import EvidencePanel from './EvidencePanel';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, Link2, Maximize, Minimize, PanelRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildoutCompanyContext, buildoutObservations, buildoutRoster } from '../data/buildout';
import { corporations } from '../data/corporations';
import { dataCenterProjects } from '../data/pipeline';
import type { Facility } from '../data/schema';
import { financingAmount, financingCases, financingDate, financingGraph, financingInfrastructure, financingRecords, instrumentKind, relationshipKinds } from '../data/financing-network';
import type { FinancingEdge, FinancingNode, FinancingRecord, RelationshipKind } from '../data/financing-network';
import { writeFinancingSelection } from '../data/financing-selection';
import type { FinancingSelection } from '../data/financing-selection';
import { FinancingGraph } from './FinancingGraph';
import './CircularFinancing.css';

const dossierRows = buildoutObservations([]).sort((a, b) => b.periodEnd.localeCompare(a.periodEnd));
const dossierMeasures = [
  { id: 'cash-capex', label: 'Cash capital spending' },
  { id: 'revenue', label: 'Company revenue' },
  { id: 'operating-income', label: 'Company operating income' },
] as const;

function financingLink(selection: FinancingSelection) {
  const params = new URLSearchParams({ view: 'circular-financing' });
  writeFinancingSelection(params, selection);
  return '?' + params;
}

function Disclosure({ row, selected }: { row: FinancingRecord; selected: boolean }) {
  const date = financingDate(row);
  const annualMinimums = row.id === 'sb-energy-openai-ai-software';
  const category = annualMinimums ? 'Derived' : row.status.startsWith('announced') ? 'Announced'
    : row.status.startsWith('reported') ? 'Reported' : 'Unclassified';
  return <li className="financing-disclosure" data-kind={instrumentKind(row.relationship)} data-record={row.id} data-selected={selected}>
    <p className="financing-disclosure-title">{row.relationship}</p>
    <strong className="financing-value">{financingAmount(row)}</strong>
    <div className="financing-record-meta">
      <span>{row.status}</span>
      {date && <time dateTime={row.event_date ?? row.event_month}>{date}</time>}
    </div>
    <p className="financing-parties">{row.from_entity} <ArrowRight size={13} role="img" aria-label="to" /> {row.to_entity}</p>
    <p>{row.note}</p>
    <EvidencePanel period={annualMinimums ? '2026–2028' : date} category={category}
      scope={row.relationship + ' · ' + row.status} sourceUrl={row.source_url} publisher={row.source_locator}
      formula={annualMinimums ? '2026–2028 minimums · $10m + $15m + $25m = $50m' : undefined} />
    {row.supporting_source_url && <div className="financing-links">
      <a href={row.supporting_source_url} target="_blank" rel="noreferrer">Supporting disclosure <ArrowUpRight size={13} aria-hidden="true" /></a>
    </div>}
  </li>;
}

function OrganizationContext({ node, sites }: { node: FinancingNode; sites: Facility[] }) {
  const corporate = corporations.find(company => company.id === node.id);
  const roster = buildoutRoster.find(company => company.id === node.id);
  const context = buildoutCompanyContext.filter(row => row.companyId === node.id);
  const crosswalk = financingInfrastructure[node.id];
  const projects = (crosswalk?.projectIds ?? []).flatMap(id => dataCenterProjects.find(project => project.id === id) ?? []);
  const assets = (crosswalk?.assetIds ?? []).flatMap(id => sites.find(site => site.id === id) ?? []);
  const financials = dossierMeasures.flatMap(({ id, label }) => {
    const row = dossierRows.find(entry => entry.companyId === node.id && entry.metric === id);
    return row ? [{ row, label }] : [];
  });
  if (!corporate && !roster && !context.length && !projects.length && !assets.length) return null;

  return <div className="financing-context">
    {(corporate || roster || financials.length > 0 || context.length > 0) && <details>
      <summary>Company disclosures <ChevronDown size={15} aria-hidden="true" /></summary>
      {roster && <p>{roster.coverageNote}</p>}
      {financials.map(({ row, label }) => <div className="financing-context-entry" key={row.id}>
        <strong>{label} · {financingAmount({ value: row.value, unit: 'USD billion' })}</strong>
        <EvidencePanel period={row.periodLabel} category={row.evidenceType} scope={row.scope} sourceUrl={row.sourceUrl}
          sourceDate={row.sourceDate} unit="USD billion" inputs={row.inputs} formula={row.formula} />
      </div>)}
      {context.map(row => <div className="financing-context-entry" key={row.id}>
        <strong>{row.title}</strong><p>{row.detail}</p>
        <EvidencePanel period={row.period} category="Company disclosure" scope={row.title}
          sourceDate={row.sourceDate} sourceUrl={row.sourceUrl} />
      </div>)}
      <div className="financing-links">
        {corporate && <a href={'?view=research&company=' + encodeURIComponent(node.id)}>Company profile <ArrowUpRight size={13} aria-hidden="true" /></a>}
        {roster?.screening === 'included' && <a href={'?view=buildout&companies=' + encodeURIComponent(node.id)}>Corporate Buildout <ArrowUpRight size={13} aria-hidden="true" /></a>}
      </div>
    </details>}
    {(projects.length > 0 || assets.length > 0) && <details>
      <summary>Projects & facilities <ChevronDown size={15} aria-hidden="true" /></summary>
      <p>Sites linked to this participant in the tracker. The links describe project roles and facility context.</p>
      <ul className="financing-context-sites">
        {projects.map(project => <li key={project.id}><a href={'?view=pipeline&project=' + encodeURIComponent(project.id)}>
          {project.name} <ArrowUpRight size={13} aria-hidden="true" /></a><small>Pipeline · {project.status}</small></li>)}
        {assets.map(site => <li key={site.id}><a href={'?view=locations&site=' + encodeURIComponent(site.id)}>
          {site.name} <ArrowUpRight size={13} aria-hidden="true" /></a><small>Atlas · {site.precision} precision</small></li>)}
      </ul>
    </details>}
  </div>;
}

interface Props {
  selection: FinancingSelection;
  sites: Facility[];
  onChange: (selection: FinancingSelection) => void;
}

export default function CircularFinancing({ selection, sites, onChange }: Props) {
  const caseFilter = financingCases.find(item => item.id === selection.caseId);
  const kindFilter = Object.hasOwn(relationshipKinds, selection.kind) ? selection.kind as RelationshipKind : '';
  const records = useMemo(() => financingRecords.filter(row => (
    (!caseFilter || row.case === caseFilter.id) && (!kindFilter || instrumentKind(row.relationship) === kindFilter)
  )), [caseFilter, kindFilter]);
  const { nodes, edges } = useMemo(() => financingGraph(records), [records]);
  const parties = new Map(nodes.map(node => [node.id, node]));
  const edge = edges.find(item => item.id === selection.relationship);
  const node = edge ? undefined : parties.get(selection.organization);
  const selectedRecord = edge?.records.find(row => row.id === selection.record);
  const chosen = edge ?? node;
  const inspector = useRef<HTMLElement>(null);
  const mapPanel = useRef<HTMLElement>(null);
  const allTypes = useRef<HTMLButtonElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const [showEvidence, setShowEvidence] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const hasGraph = nodes.length > 0;

  useEffect(() => {
    function changed() {
      setFullscreen(document.fullscreenElement === workspace.current);
    }
    document.addEventListener('fullscreenchange', changed);
    return () => document.removeEventListener('fullscreenchange', changed);
  }, []);
  const counts = new Map<string, number>();
  for (const item of edges) {
    counts.set(item.from, 1 + (counts.get(item.from) ?? 0));
    if (item.to !== item.from) counts.set(item.to, 1 + (counts.get(item.to) ?? 0));
  }
  const sortedNodes = [...nodes].sort((a, b) => a.name.localeCompare(b.name));
  const activeSelection = {
    caseId: caseFilter?.id ?? '', kind: kindFilter, organization: node?.id ?? '', relationship: edge?.id ?? '',
    record: selectedRecord?.id ?? '',
  };
  const allCaseIds = new Set(edge?.records.map(row => row.case));
  const edgeCases = financingCases.filter(item => allCaseIds.has(item.id));

  function update(changes: Partial<FinancingSelection>) {
    const next = { ...activeSelection, ...changes };
    if (next.relationship !== activeSelection.relationship && changes.record === undefined) next.record = '';
    onChange(next);
  }

  function revealInspector(moveFocus: boolean) {
    setShowEvidence(true);
    requestAnimationFrame(() => {
      if (holder.current) holder.current.scrollTop = 0;
      if (moveFocus) inspector.current?.focus({ preventScroll: true });
      if (window.matchMedia('(max-width: 980px)').matches) {
        inspector.current?.scrollIntoView({ block: 'start' });
      }
    });
  }

  function selectNode(id: string, moveFocus = true) {
    update({ organization: id, relationship: '' });
    if (id) revealInspector(moveFocus);
  }

  function selectEdge(id: string, record = '') {
    update({ organization: '', relationship: id, record });
    revealInspector(true);
  }

  function returnToMap() {
    mapPanel.current?.focus({ preventScroll: true });
    mapPanel.current?.scrollIntoView({ block: 'start' });
  }

  function edgeName(item: FinancingEdge) {
    return [parties.get(item.from)?.name, parties.get(item.to)?.name];
  }

  async function toggleFullscreen() {
    try {
      if (fullscreen) await document.exitFullscreen();
      else await workspace.current?.requestFullscreen();
    } catch {
      // Some embedded browsers advertise fullscreen but deny it for this document.
      setFullscreen(false);
    }
  }

  return <div className="financing-page">
    <header className="financing-hero">
      <div>
        <h1>Circular Financing</h1>
        <p>Investments, purchase commitments, and credit behind the AI buildout.</p>
      </div>
      <dl className="financing-counts" aria-live="polite">
        <div><dd>{nodes.length}</dd><dt>Participants</dt></div>
        <div><dd>{edges.length}</dd><dt>Relationships</dt></div>
        <div><dd>{records.length}</dd><dt>Records</dt></div>
      </dl>
    </header>

    <section className="financing-controls" aria-label="Network filters">
      <label><span>Case</span><select value={caseFilter?.id ?? ''} onChange={event => update({ caseId: event.target.value, organization: '', relationship: '', kind: '' })}>
        <option value="">All cases</option>
        {financingCases.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <label><span>Participant</span><select value={node?.id ?? ''} onChange={event => selectNode(event.target.value, false)}>
        <option value="">All participants</option>
        {sortedNodes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <div className="financing-kind-controls" aria-label="Relationship type">
        <button ref={allTypes} type="button" aria-pressed={!kindFilter} onClick={() => update({ kind: '', relationship: '' })}>All types</button>
        {(Object.keys(relationshipKinds) as RelationshipKind[]).map(kind => (
          <button type="button" key={kind} data-kind={kind} aria-pressed={kind === kindFilter}
            onClick={() => update({ kind: kind === kindFilter ? '' : kind, relationship: '' })}>
            <span className="financing-key" aria-hidden="true" />{relationshipKinds[kind].label}
          </button>
        ))}
      </div>
    </section>

    <div className="financing-workspace" ref={workspace} data-evidence={hasGraph && showEvidence}>
      <section className="financing-network" ref={mapPanel} tabIndex={-1} aria-label="Relationship map">
        <div className="financing-panel-heading">
          <h2>Relationship map</h2>
          <div className="financing-map-actions">
            <a href={financingLink(activeSelection)} title="Permalink"><Link2 size={16} aria-hidden="true" /><span>Permalink</span></a>
            {hasGraph && <button type="button" aria-expanded={showEvidence} aria-controls="financing-evidence" title="Toggle evidence"
              onClick={() => setShowEvidence(value => !value)}><PanelRight size={17} aria-hidden="true" /><span>Evidence</span></button>}
            {hasGraph && document.fullscreenEnabled && <button type="button" onClick={toggleFullscreen} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
              {fullscreen ? <Minimize size={17} aria-hidden="true" /> : <Maximize size={17} aria-hidden="true" />}
              <span>{fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</span>
            </button>}
          </div>
        </div>
        {hasGraph ? <>
          <FinancingGraph key={activeSelection.caseId + '/' + kindFilter} nodes={nodes} edges={edges}
            organization={node?.id ?? ''} relationship={edge?.id ?? ''} onOrganization={selectNode} onRelationship={selectEdge} />
          <p className="financing-map-note">Select a participant or connection to inspect its evidence.</p>
        </> : <div className="financing-no-graph empty-actions">
          <p role="status">No records match this case and relationship type.</p>
          <button type="button" className="button" onClick={() => { allTypes.current?.focus(); update({ kind: '', relationship: '' }); }}>Show all types</button>
        </div>}
        {caseFilter && <div className="financing-case-brief">
          <p><strong>{caseFilter.title}.</strong> {caseFilter.summary}</p>
          <div className="financing-links">
            {caseFilter.projectId && <a href={'?view=pipeline&project=' + encodeURIComponent(caseFilter.projectId)}>Pipeline project <ArrowUpRight size={13} aria-hidden="true" /></a>}
            {caseFilter.timelineId && <a href={'?view=buildout&case=' + encodeURIComponent(caseFilter.timelineId) + '#buildout-deployment'}>Deployment timeline <ArrowUpRight size={13} aria-hidden="true" /></a>}
            <a href={'?view=buildout&financing=' + encodeURIComponent(caseFilter.id) + '#buildout-financing'}>Buildout evidence <ArrowUpRight size={13} aria-hidden="true" /></a>
          </div>
        </div>}
      </section>

      <section className="financing-inspector" id="financing-evidence" ref={inspector} hidden={!showEvidence || !hasGraph} tabIndex={-1} aria-labelledby="financing-inspector-title">
        <div className="financing-panel-heading">
          <h2 id="financing-inspector-title">Evidence</h2>
          <div className="financing-evidence-actions">
            <button className="financing-return" type="button" onClick={returnToMap}><ArrowUp size={15} aria-hidden="true" /> Back to map</button>
            {chosen && <button className="financing-clear" type="button" onClick={() => { update({ organization: '', relationship: '' }); revealInspector(true); }}>
              <ArrowLeft size={15} aria-hidden="true" /> Clear focus
            </button>}
          </div>
        </div>
        <div className="financing-inspector-body" ref={holder}>
          {edge ? <>
            <h3 className="financing-entity-heading">
              <button type="button" onClick={() => selectNode(edge.from)}>{edgeName(edge)[0]}</button>
              <ArrowRight size={16} role="img" aria-label="to" />
              <button type="button" onClick={() => selectNode(edge.to)}>{edgeName(edge)[1]}</button>
            </h3>
            <p className="financing-edge-meta" data-kind={edge.kind}>{relationshipKinds[edge.kind].label} · {edge.records.length} {edge.records.length === 1 ? 'record' : 'records'}</p>
            {edgeCases.length > 0 && !caseFilter && <div className="financing-case-links">
              {edgeCases.map(item => <button type="button" key={item.id} onClick={() => update({ caseId: item.id })}>{item.title} <ArrowUpRight size={13} aria-hidden="true" /></button>)}
            </div>}
            <ul className="financing-disclosures">
              {selectedRecord && <Disclosure key={selectedRecord.id} row={selectedRecord} selected />}
              {edge.records.filter(row => row !== selectedRecord).map(row => <Disclosure key={row.id} row={row} selected={false} />)}
            </ul>
          </> : node ? <>
            <h3>{node.name}</h3>
            {node.aliases.length > 1 && <p className="financing-aliases">Names in these records include {node.aliases.join(', ')}.</p>}
            <OrganizationContext node={node} sites={sites} />
            <h4 className="financing-subheading">Relationships</h4>
            <ul className="financing-options">
              {edges.filter(item => item.from === node.id || item.to === node.id).map(item => {
                const [from, to] = edgeName(item);
                return <li key={item.id}><button type="button" data-kind={item.kind} onClick={() => selectEdge(item.id)}>
                  <span>{from} <ArrowRight size={13} role="img" aria-label="to" /> {to}</span>
                  <small>{relationshipKinds[item.kind].label} · {item.records.length === 1 ? financingAmount(item.records[0]) : item.records.length + ' records'}</small>
                </button></li>;
              })}
            </ul>
          </> : <>
            <h3>Explore a participant</h3>
            <p className="financing-overview-copy">Open a participant to find its counterparties, disclosures and related sites. Different instruments and stages can describe the same deal.</p>
            <ul className="financing-options">
              {[...nodes].sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || a.name.localeCompare(b.name))
                .slice(0, 8).map(item => <li key={item.id}><button type="button" onClick={() => selectNode(item.id)}>
                  <span>{item.name} <ArrowUpRight size={14} aria-hidden="true" /></span>
                  <small>{counts.get(item.id)} {(counts.get(item.id) ?? 0) === 1 ? 'relationship' : 'relationships'}</small>
                </button></li>)}
            </ul>
          </>}
        </div>
      </section>
    </div>
  </div>;
}
