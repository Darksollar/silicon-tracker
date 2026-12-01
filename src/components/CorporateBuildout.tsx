import { ArrowUpRight, ChevronDown, Download, Link2, MapPin } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { buildoutCompanyContext, buildoutComparisonRows, buildoutCsv, buildoutDate, buildoutObservations, buildoutProjects, buildoutRoster, buildoutTimelineCsv, comparisonPeriodLabel, includedBuildoutCompanies, periodKey } from '../data/buildout';
import type { BuildoutObservation } from '../data/buildout';
import { buildoutMetrics, writeBuildoutSelection } from '../data/buildout-selection';
import type { BuildoutMetric, BuildoutSelection } from '../data/buildout-selection';
import { corporations } from '../data/corporations';
import type { MetricSeries } from '../data/research-schema';
import spendingDisclosures from '../data/spending-disclosures.json';
import { FinancingEvidence } from './FinancingEvidence';
import './CorporateBuildout.css';

interface Props {
  selection: BuildoutSelection;
  series: MetricSeries[];
  pending: boolean;
  error: boolean;
  onChange: (selection: BuildoutSelection) => void;
}

const metricChoices = Object.entries(buildoutMetrics) as [BuildoutMetric, { label: string; detail: string }][];
const comparisonOrder = ['mag7', 'neocloud', 'other'] as const;
const cohortLabels = { mag7: 'Magnificent Seven', neocloud: 'Neoclouds', other: 'Other buildout companies' };
const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
const dollars = (value: number) => (value < 0 ? '−' : '') + '$' + numberFormat.format(Math.abs(value));
const stageLabel = (stage: string) => stage.charAt(0).toUpperCase() + stage.slice(1);

function downloadCsv(contents: string, filename: string) {
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'silicon-tracker-' + filename + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CorporateBuildout({ selection, series, pending, error, onChange }: Props) {
  const allRows = useMemo(() => buildoutObservations(series), [series]);
  const [shareStatus, setShareStatus] = useState('');
  const companies = selection.companies.flatMap(id => includedBuildoutCompanies.find(company => company.id === id) ?? []);
  const metric = buildoutMetrics[selection.measure];
  const relevant = allRows.filter(row => row.metric === selection.measure && companies.some(company => company.id === row.companyId));
  const percent = selection.measure === 'customer-concentration';
  const formatValue = (value: number, withUnit = false) => percent ? numberFormat.format(value) + '%' : dollars(value) + (withUnit ? 'B' : '');
  const byPeriod = new Map<string, BuildoutObservation[]>();
  for (const row of relevant) {
    const key = periodKey(row);
    const group = byPeriod.get(key) ?? [];
    group.push(row);
    byPeriod.set(key, group);
  }
  const periods = [...byPeriod.keys()].sort((a, b) => b.slice(11).localeCompare(a.slice(11)) || b.localeCompare(a));
  const period = periods.includes(selection.period) ? selection.period :
    periods.find(key => new Set(buildoutComparisonRows(byPeriod.get(key) ?? []).map(row => row.companyId)).size > 1) ??
    periods[0] ?? '';
  const periodRows = byPeriod.get(period) ?? [];
  const paired = companies.map(company => {
    const available = relevant.filter(row => row.companyId === company.id);
    const alternatePeriod = periods.find(key => key !== period && available.some(row => periodKey(row) === key));
    return { company, aligned: periodRows.filter(row => row.companyId === company.id),
      alternate: available.find(row => periodKey(row) === alternatePeriod),
      available: available.length };
  });
  const chartRows = buildoutComparisonRows(periodRows);
  const selectedRow = periodRows.find(row => row.id === selection.evidence) ??
    companies.map(company => chartRows.find(row => row.companyId === company.id)).find(Boolean) ?? periodRows[0];
  const selectedCompany = companies.find(company => company.id === selectedRow?.companyId);
  const companyProjects = buildoutProjects.filter(entry => selectedCompany && entry.companyIds.includes(selectedCompany.id));
  const project = buildoutProjects.find(entry => entry.id === selection.project) ?? companyProjects[0] ??
    buildoutProjects.find(entry => entry.companyIds.some(id => companies.some(company => company.id === id))) ??
    buildoutProjects[0];
  const guidanceByCompany = companies.map(company => ({
    company, disclosures: spendingDisclosures.filter(row => row.companyId === company.id)
      .sort((a, b) => b.sourceDate.localeCompare(a.sourceDate)),
  })).filter(({ disclosures }) => disclosures.length);
  const [start, end] = period.split('/');
  const min = Math.min(0, ...chartRows.map(row => row.value));
  const max = Math.max(percent ? 100 : 0, ...chartRows.map(row => row.value));
  const span = max - min || 1;
  const zero = -min / span * 100;
  const resolved = { ...selection, period, evidence: selectedRow?.id ?? '', project: project?.id ?? '' };

  function buildoutLink(changes: Partial<BuildoutSelection> = {}, anchor = '') {
    const params = new URLSearchParams({ view: 'buildout' });
    writeBuildoutSelection(params, { ...resolved, ...changes });
    return '?' + params + anchor;
  }
  const shareLink = buildoutLink();

  useEffect(() => {
    const hash = window.location.hash;
    if (['#buildout-comparison', '#buildout-deployment', '#buildout-financing', '#buildout-coverage'].includes(hash)) {
      const section = document.getElementById(hash.slice(1));
      if (section instanceof HTMLDetailsElement) section.open = true;
      section?.scrollIntoView({ block: 'start' });
    }
  }, []);

  function update(changes: Partial<BuildoutSelection>) {
    setShareStatus('');
    onChange({ ...resolved, project: selection.project, ...changes });
  }

  function toggleCompany(id: string) {
    update({ companies: selection.companies.includes(id) ? selection.companies.filter(company => company !== id) : [...selection.companies, id] });
  }

  function inspectObservation(id: string) {
    update({ evidence: id });
    if (window.matchMedia('(max-width: 760px)').matches) {
      const evidence = document.getElementById('buildout-evidence');
      evidence?.focus({ preventScroll: true });
      evidence?.scrollIntoView({ block: 'start' });
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(shareLink, window.location.href).href);
      setShareStatus('Link copied.');
    } catch {
      setShareStatus('Open the comparison link to copy its address.');
    }
  }

  return (
    <div className="buildout-page">
      <header className="buildout-hero">
        <h1>Corporate AI buildout</h1>
        <p>Compare corporate spending and business results, then follow the disclosures behind named infrastructure projects.</p>
        <nav className="buildout-jump" aria-label="Buildout sections">
          <a href="#buildout-comparison">Quarterly comparison</a>
          <a href="#buildout-deployment">Deployment timelines</a>
          <a href="#buildout-financing">Financing relationships</a>
          <a href="#buildout-coverage" onClick={() => {
            const coverage = document.getElementById('buildout-coverage');
            if (coverage instanceof HTMLDetailsElement) coverage.open = true;
          }}>Coverage</a>
        </nav>
      </header>

      <section id="buildout-comparison" className="buildout-panel buildout-comparison" aria-labelledby="buildout-comparison-title">
        <div className="buildout-section-heading">
          <h2 id="buildout-comparison-title">Quarterly comparison</h2>
          <div className="buildout-actions" aria-label="Comparison actions">
            <a href={shareLink} title="Open this exact comparison"><Link2 size={15} aria-hidden="true" /> Permalink</a>
            <button type="button" onClick={copyLink}>Copy link</button>
            <button type="button" disabled={!periodRows.length} onClick={() => downloadCsv(buildoutCsv(paired.flatMap(entry => entry.aligned)), selection.measure + '-' + end)}>
              <Download size={15} aria-hidden="true" /> CSV
            </button>
          </div>
        </div>
        {shareStatus && <p className="buildout-feedback" role="status">{shareStatus}</p>}
        <div className="buildout-controls">
          <label><span>Measure</span><select value={selection.measure} onChange={event => update({ measure: event.target.value as BuildoutMetric, evidence: '' })}>
            {metricChoices.map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
          </select></label>
          <label><span>Reporting window</span><select value={period} disabled={!periods.length} onChange={event => update({ period: event.target.value, evidence: '' })}>
            {!periods.length && <option value="">No periods in this selection</option>}
            {periods.map(key => <option key={key} value={key}>{comparisonPeriodLabel(key)}</option>)}
          </select></label>
          <details className="buildout-picker" onToggle={event => {
            if (event.currentTarget.open && window.matchMedia('(max-width: 760px)').matches) {
              event.currentTarget.querySelector('.buildout-picker-menu')?.scrollIntoView({ block: 'nearest' });
            }
          }}>
            <summary><span>Companies</span><strong>{companies.length} selected</strong><ChevronDown size={16} aria-hidden="true" /></summary>
            <div className="buildout-picker-menu">
              {comparisonOrder.map(group => <fieldset key={group}>
                <legend>{cohortLabels[group]}</legend>
                {includedBuildoutCompanies.filter(company => company.group === group).map(company => (
                  <label key={company.id}><input type="checkbox" checked={selection.companies.includes(company.id)} onChange={() => toggleCompany(company.id)} />{company.name}</label>
                ))}
              </fieldset>)}
            </div>
          </details>
        </div>
        <p className="buildout-measure-note">{metric.detail}</p>
        {!!periodRows.length && chartRows.length !== periodRows.length && <p className="buildout-measure-note">
          {chartRows.length ? 'The chart uses one reporting basis. Other figures appear below in text.' : 'The figures for this window use different reporting bases and appear as text.'}
        </p>}
        {pending && <p className="buildout-message" role="status">Loading historical series…</p>}
        {error && <p className="buildout-message" role="alert">Historical series could not be loaded. The reviewed filing records are still available.</p>}
        {!companies.length && <p className="buildout-message">Select companies to begin a comparison.</p>}
        {!!companies.length && <div className="buildout-comparison-body">
          <div className="buildout-plot">
            <div className="buildout-axis-heading">
              <span>{start && end ? <>{buildoutDate(start)} – {buildoutDate(end)}</> : 'Quarterly coverage'}</span>
              {!!periodRows.length && <span>{percent ? '% of revenue' : 'USD billions'}</span>}
            </div>
            <ul className="buildout-chart">
              {paired.map(({ company, aligned, available, alternate }) => {
                const bars = aligned.filter(row => chartRows.includes(row));
                const other = aligned.filter(row => !chartRows.includes(row));
                return <li key={company.id} className="buildout-chart-company">
                  {bars.map(row => {
                    const width = Math.abs(row.value) / span * 100;
                    return <button type="button" className="buildout-bar-row" key={row.id} aria-pressed={selectedRow?.id === row.id}
                      aria-controls="buildout-evidence" onClick={() => inspectObservation(row.id)}>
                      <span className="buildout-chart-label"><strong>{company.name}</strong><small>{row.periodLabel}{row.comparison ? ' · See definition' : ''}</small></span>
                      <span className="buildout-track" aria-hidden="true">
                        <span className="buildout-zero" style={{ left: zero + '%' }} />
                        <span className="buildout-fill" data-negative={row.value < 0} style={{ marginLeft: (row.value < 0 ? zero - width : zero) + '%', width: width + '%' }} />
                      </span>
                      <span className="buildout-number">{formatValue(row.value)}</span>
                    </button>;
                  })}
                  {other.map(row => <button type="button" className="buildout-text-row" key={row.id} aria-pressed={selectedRow?.id === row.id}
                    aria-controls="buildout-evidence" onClick={() => inspectObservation(row.id)}>
                    <span><strong>{company.name}</strong><small>{row.periodLabel} · {row.scope}</small></span>
                    <span className="buildout-number">{formatValue(row.value, true)}</span>
                  </button>)}
                  {!aligned.length && <div className="buildout-text-row buildout-missing">
                    <span><strong>{company.name}</strong><small>{available && period ? 'No matching dates' : 'No verified figure for this measure'}</small></span>
                    {alternate && <button type="button" className="buildout-inline-button" onClick={() => update({ period: periodKey(alternate), evidence: alternate.id })}>
                      View {comparisonPeriodLabel(periodKey(alternate))}
                    </button>}
                  </div>}
                </li>;
              })}
            </ul>
          </div>
          <aside id="buildout-evidence" className="buildout-evidence" tabIndex={-1} aria-labelledby="buildout-evidence-title">
            <h3 id="buildout-evidence-title">Observation evidence</h3>
            {selectedRow && selectedCompany ? <>
              <div className="buildout-evidence-value"><strong>{formatValue(selectedRow.value, true)}</strong><span>{selectedRow.evidenceType === 'derived' ? 'Calculated' : 'Reported'}</span></div>
              <p className="buildout-evidence-company">{selectedCompany.name} · {selectedRow.periodLabel}</p>
              <dl className="buildout-evidence-facts">
                <div><dt>Scope</dt><dd>{selectedRow.scope}</dd></div>
                <div><dt>Definition</dt><dd>{selectedRow.definition}</dd></div>
              {['cash-capex', 'lease-inclusive-capex', 'finance-lease-additions', 'revenue', 'operating-income', 'net-income', 'cloud-revenue', 'cloud-operating-income'].includes(selectedRow.metric) &&
                  <div><dt>AI-specific amount</dt><dd>Unavailable in this measure.</dd></div>}
              </dl>
              {selectedRow.locator && <p className="buildout-locator">{selectedRow.locator}</p>}
              <a className="buildout-source" href={selectedRow.sourceUrl} target="_blank" rel="noreferrer">Original disclosure · {buildoutDate(selectedRow.sourceDate)} <ArrowUpRight size={14} aria-hidden="true" /></a>
              {(selectedRow.formula || selectedRow.inputs?.length) && <details className="buildout-calculation" key={selectedRow.id}>
                <summary>Calculation and inputs <ChevronDown size={14} aria-hidden="true" /></summary>
                {selectedRow.formula && <p>{selectedRow.formula}</p>}
                <ul>{selectedRow.inputs?.map((input, index) => <li key={input.sourceUrl + index}>
                  <a href={input.sourceUrl} target="_blank" rel="noreferrer">{input.label} <ArrowUpRight size={12} aria-hidden="true" /></a>
                  {input.value !== undefined && <strong>{formatValue(input.value, true)}</strong>}
                  {input.sourceDate && <small>{buildoutDate(input.sourceDate)}</small>}
                </li>)}</ul>
              </details>}
            </> : <p className="buildout-empty">A sourced figure will appear here when one is available for the selection.</p>}
            {!!companyProjects.length && <div className="buildout-related" aria-label="Related deployment timelines">
              {companyProjects.map(entry => <button type="button" key={entry.id} onClick={() => {
                update({ project: entry.id });
                const heading = document.getElementById('buildout-deployment-title');
                heading?.focus({ preventScroll: true });
                document.getElementById('buildout-deployment')?.scrollIntoView({ block: 'start' });
              }}>{entry.title} timeline <ArrowUpRight size={14} aria-hidden="true" /></button>)}
            </div>}
          </aside>
        </div>}
        {guidanceByCompany.map(({ company, disclosures }) => <details className="buildout-disclosures" key={company.id}>
          <summary>{company.name} spending guidance and breakdowns <ChevronDown size={16} aria-hidden="true" /></summary>
          <ul>{disclosures.map(row => <li key={row.id}>
            <div className="buildout-disclosure-date"><time dateTime={row.sourceDate}>{buildoutDate(row.sourceDate)}</time><span>{row.type === 'guidance' ? 'Management guidance' : 'Reported breakdown'}</span></div>
            <div><h3>{row.value}</h3><p>{row.period} · {row.scope}</p><p>{row.note}</p>
              <a className="buildout-source" href={row.sourceUrl} target="_blank" rel="noreferrer">Original disclosure <ArrowUpRight size={14} aria-hidden="true" /></a>
            </div>
          </li>)}</ul>
        </details>)}
      </section>

      {project && <section id="buildout-deployment" className="buildout-panel buildout-deployment" aria-labelledby="buildout-deployment-title">
        <div className="buildout-section-heading">
          <div><h2 id="buildout-deployment-title" tabIndex={-1}>Deployment timelines</h2><p>Follow a campus from commitments through the latest documented stage.</p></div>
          <label className="buildout-project-select"><span>Project</span><select value={project.id} onChange={event => update({ project: event.target.value })}>
            {buildoutProjects.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select></label>
        </div>
        <div className="buildout-project">
          <div className="buildout-project-detail">
            <h3>{project.title}</h3>
            <p><MapPin size={15} aria-hidden="true" /> {project.location}</p>
            <ul>{project.roles.map(role => <li key={role}>{role}</li>)}</ul>
            <div className="buildout-project-links">
              {project.assetId && <a href={'?site=' + encodeURIComponent(project.assetId)}>Atlas asset <ArrowUpRight size={14} aria-hidden="true" /></a>}
              {project.projectId && <a href={'?view=pipeline&project=' + encodeURIComponent(project.projectId)}>Pipeline record <ArrowUpRight size={14} aria-hidden="true" /></a>}
              <button type="button" onClick={() => downloadCsv(buildoutTimelineCsv(project), project.id)}><Download size={14} aria-hidden="true" /> Timeline CSV</button>
            </div>
          </div>
          <ol className="buildout-timeline">{project.events.map(event => (
            <li key={event.id}>
              <div className="buildout-event-meta">
                <span data-stage={event.stage}>{stageLabel(event.stage)}</span>
                <time dateTime={event.eventDate ?? event.sourceDate}>{buildoutDate(event.eventDate ?? event.sourceDate)}{event.eventDate ? '' : ' · disclosure date'}</time>
              </div>
              <h4>{event.title}</h4>
              <p>{event.detail}</p>
              {event.locator && <p className="buildout-locator">{event.locator}</p>}
              <a className="buildout-source" href={event.sourceUrl} target="_blank" rel="noreferrer">{event.publisher} · {buildoutDate(event.sourceDate)} <ArrowUpRight size={14} aria-hidden="true" /></a>
            </li>
          ))}</ol>
        </div>
      </section>}

      <FinancingEvidence selection={selection.financing} onSelect={financing => update({ financing })}
        permalink={financing => buildoutLink({ financing }, '#buildout-financing')}
        timelineLink={(project, financing) => buildoutLink({ project, financing }, '#buildout-deployment')} />

      <details id="buildout-coverage" className="buildout-panel buildout-coverage">
        <summary><h2>Company coverage</h2><span>{includedBuildoutCompanies.length} included · {buildoutRoster.length - includedBuildoutCompanies.length} under review</span><ChevronDown size={18} aria-hidden="true" /></summary>
        <p>Coverage includes major cloud operators, AI labs, chip suppliers and colocation partners. Neocloud screening uses documented deployments, contracted capacity, material customer commitments, or accelerated compute revenue.</p>
        <ul>{buildoutRoster.map(company => {
          const records = allRows.filter(row => row.companyId === company.id);
          const latest = records.map(row => row.periodEnd).sort().at(-1);
          const context = buildoutCompanyContext.filter(row => row.companyId === company.id);
          return <li key={company.id}>
            <div><strong>{company.name}</strong><small>{company.screening === 'review' ? 'Under review' : cohortLabels[company.group]}</small></div>
            <div><p>{company.role}</p><p>{company.coverageNote}</p><p>{company.signal}</p>
              <div className="buildout-coverage-links">
                <a className="buildout-source" href={company.sourceUrl} target="_blank" rel="noreferrer">Coverage evidence{company.sourceDate && ' · ' + buildoutDate(company.sourceDate)} <ArrowUpRight size={14} aria-hidden="true" /></a>
                {corporations.some(entry => entry.id === company.id) && <a href={'?view=research&company=' + encodeURIComponent(company.id)}>Company profile <ArrowUpRight size={14} aria-hidden="true" /></a>}
              </div>
              {!!context.length && <details className="buildout-calculation">
                <summary>Company context <ChevronDown size={14} aria-hidden="true" /></summary>
                {context.map(row => <div key={row.id}>
                  <p><strong>{row.title}</strong> · {row.period}</p>
                  <p>{row.detail}</p>
                  <a className="buildout-source" href={row.sourceUrl} target="_blank" rel="noreferrer">Original disclosure · {buildoutDate(row.sourceDate)} <ArrowUpRight size={14} aria-hidden="true" /></a>
                </div>)}
              </details>}
            </div>
            <div><small>Reviewed {buildoutDate(company.reviewedOn)}</small>
              <small>{latest ? 'Latest financial period ends ' + buildoutDate(latest) : 'Financial comparisons unavailable'}</small>
            </div>
          </li>;
        })}</ul>
      </details>
    </div>
  );
}
