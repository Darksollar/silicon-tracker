import { ArrowRight, ArrowUpRight, FileText, Network, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { layerById } from '../data/catalog';
import { relationshipVerification } from '../data/verification';
import type { Corporation } from '../data/research-schema';
import type { ChainRelationship, EvidenceTier, Facility, LayerId } from '../data/schema';

const chainOrder: LayerId[] = ['materials', 'equipment', 'foundry', 'memory', 'packaging', 'accelerator', 'compute', 'power'];

interface Props {
  facilities: Facility[];
  relationships: ChainRelationship[];
  sites: Map<string, Facility>;
  corporations: Corporation[];
  onSelect: (site: Facility) => void;
  onCompany: (id: string) => void;
}

function StageButton({ id, active, count, onClick }: { id: LayerId | 'all'; active: boolean; count: number; onClick: () => void }) {
  const label = id === 'all' ? 'All stages' : layerById[id].label;
  return (
    <button className="chain-stage" aria-pressed={active} onClick={onClick}>
      <span>{label}</span><span className="chain-stage-count">{count}</span>
    </button>
  );
}

export function ChainView({ facilities, relationships, sites, corporations, onSelect, onCompany }: Props) {
  const [stage, setStage] = useState<LayerId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [tier, setTier] = useState<EvidenceTier | 'all' | 'unverified'>('all');

  const byId = useMemo(() => new Map(facilities.map(site => [site.id, site])), [facilities]);
  const corporationById = useMemo(() => new Map(corporations.map(corporation => [corporation.id, corporation])), [corporations]);
  const stageCounts = useMemo(() => Object.fromEntries(chainOrder.map(id => [id, facilities.filter(site => site.layer === id).length])) as Record<LayerId, number>, [facilities]);
  const kinds = useMemo(() => [...new Set(relationships.map(edge => edge.kind))].sort(), [relationships]);
  const totalSources = useMemo(() => new Set(relationships.flatMap(edge => edge.sources.map(source => source.url))).size, [relationships]);
  const tierCounts = useMemo(() => {
    const counts: Record<EvidenceTier | 'unverified', number> = { Primary: 0, Secondary: 0, Estimate: 0, Inferred: 0, unverified: 0 };
    for (const edge of relationships) {
      const value = relationshipVerification[edge.id]?.tier;
      if (value) counts[value]++; else counts.unverified++;
    }
    return counts;
  }, [relationships]);

  const filteredAssets = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return facilities
      .filter(site => (stage === 'all' || site.layer === stage) && (!needle || (site.name + ' ' + site.organization + ' ' + site.locality + ' ' + site.kind).toLowerCase().includes(needle)))
      .sort((a, b) => chainOrder.indexOf(a.layer) - chainOrder.indexOf(b.layer) || a.name.localeCompare(b.name));
  }, [facilities, query, stage]);

  const filteredRelationships = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return relationships
      .filter(edge => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        const fromName = from?.name ?? corporationById.get(edge.from)?.name ?? '';
        const toName = to?.name ?? corporationById.get(edge.to)?.name ?? '';
        const inStage = stage === 'all' || from?.layer === stage || to?.layer === stage;
        const inKind = kind === 'all' || edge.kind === kind;
        const matches = !needle || (edge.title + ' ' + edge.detail + ' ' + fromName + ' ' + toName).toLowerCase().includes(needle);
        return inStage && inKind && matches;
      })
      .sort((a, b) => (b.asOf ?? '').localeCompare(a.asOf ?? ''));
  }, [byId, corporationById, kind, query, relationships, stage]);

  return (
    <div className="chain-workspace">
      <header className="chain-heading">
        <div>
          <p className="company-kicker"><Network size={16} aria-hidden="true" /> Documented value chain</p>
          <h1>From wafer to watt</h1>
          <p className="chain-subhead">{facilities.length} mapped assets · {relationships.length} documented relationships · {totalSources} relationship sources</p>
          <div className="chain-verification" aria-label="Source tiers">
            <span data-tier="Primary">{tierCounts.Primary} primary</span>
            <span data-tier="Secondary">{tierCounts.Secondary} secondary</span>
            <span data-tier="Estimate">{tierCounts.Estimate} estimate</span>
            <span data-tier="Inferred">{tierCounts.Inferred} inferred</span>
            {tierCounts.unverified > 0 && <span data-tier="Unverified">{tierCounts.unverified} unverified</span>}
          </div>
        </div>
        <div className="chain-summary">
          <div><strong>{stageCounts.equipment}</strong><span>equipment sites</span></div>
          <div><strong>{stageCounts.foundry + stageCounts.memory}</strong><span>fab sites</span></div>
          <div><strong>{stageCounts.packaging}</strong><span>packaging sites</span></div>
          <div><strong>{stageCounts.power}</strong><span>power sites</span></div>
        </div>
      </header>

      <div className="chain-controls">
        <div className="chain-stage-list" role="group" aria-label="Filter by chain stage">
          <StageButton id="all" active={stage === 'all'} count={facilities.length} onClick={() => setStage('all')} />
          {chainOrder.map(id => <StageButton key={id} id={id} active={stage === id} count={stageCounts[id]} onClick={() => setStage(id)} />)}
        </div>
        <label className="chain-search"><Search size={15} aria-hidden="true" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Filter assets and relationships" aria-label="Filter the value chain" /></label>
        <label className="chain-kind"><span>Link</span><select value={kind} onChange={event => setKind(event.target.value)}>
          <option value="all">All links</option>
          {kinds.map(item => <option key={item} value={item}>{item}</option>)}
        </select></label>
        <label className="chain-kind"><span>Source</span><select value={tier} onChange={event => setTier(event.target.value as EvidenceTier | 'all' | 'unverified')}>
          <option value="all">All tiers</option>
          <option value="Primary">Primary</option>
          <option value="Secondary">Secondary</option>
          <option value="Estimate">Estimate</option>
          <option value="Inferred">Inferred</option>
          {tierCounts.unverified > 0 && <option value="unverified">Unverified</option>}
        </select></label>
      </div>

      <div className="chain-body">
        <section className="chain-panel chain-assets" aria-label="Assets in this stage">
          <div className="research-panel-title"><h2>{stage === 'all' ? 'All assets' : layerById[stage].label}</h2><span>{filteredAssets.length}</span></div>
          <ul className="chain-asset-list">
            {filteredAssets.map(site => {
              const layer = layerById[site.layer];
              return <li key={site.id}>
                <button onClick={() => onSelect(site)}>
                  <span className="chain-asset-layer" style={{ '--layer-color': layer.color } as CSSProperties}>{layer.shortLabel}</span>
                  <strong>{site.name}</strong>
                  <small>{site.organization} · {site.locality}</small>
                  <span className="chain-asset-kind">{site.kind}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </li>;
            })}
          </ul>
          {filteredAssets.length === 0 && <p className="no-results">No assets match this filter.</p>}
        </section>

        <section className="chain-panel chain-ledger" aria-label="Relationship ledger">
          <div className="research-panel-title"><h2>Relationship ledger</h2><span>{filteredRelationships.length} links</span></div>
          <p className="chain-note">Each row names the linked site or organization, its disclosure scope and at least one source. A site-to-company link documents a named company’s role at a location; it does not create a second facility or imply a route between map pins. Company-level links are not site-level material movements. Source tier reflects the strongest available evidence: primary filing or release, secondary reporting, market estimate, or explicit industry-structure inference.</p>
          <ol className="chain-relation-list">
            {filteredRelationships.map(edge => {
              const from = byId.get(edge.from) ?? sites.get(edge.from);
              const to = byId.get(edge.to) ?? sites.get(edge.to);
              const fromCompany = corporationById.get(edge.from);
              const toCompany = corporationById.get(edge.to);
              if ((!from && !fromCompany) || (!to && !toCompany)) return null;
              return <li key={edge.id} className="chain-relation">
                <div className="chain-relation-head">
                  <span className="chain-relation-kind">{edge.kind} · {edge.scope}</span>
                  {(() => { const verification = relationshipVerification[edge.id]; return <span className="chain-tier" data-tier={verification?.tier ?? 'Unverified'} title={verification?.note ?? 'No verification record'}>{verification?.tier ?? 'Unverified'}</span>; })()}
                  {edge.basis && <span className="chain-basis" data-basis={edge.basis}>{edge.basis}</span>}
                  {edge.asOf && <span className="chain-date">{edge.asOf}</span>}
                </div>
                <div className="chain-relation-route">
                  {from ? <button onClick={() => onSelect(from)}>{from.name}</button> : <button onClick={() => onCompany(fromCompany!.id)}>{fromCompany!.name}</button>}
                  <ArrowRight size={14} aria-hidden="true" />
                  {to ? <button onClick={() => onSelect(to)}>{to.name}</button> : <button onClick={() => onCompany(toCompany!.id)}>{toCompany!.name}</button>}
                </div>
                <h3>{edge.title}</h3>
                <p>{edge.detail}</p>
                <ul className="chain-relation-sources">
                  {edge.sources.map(source => <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer"><FileText size={13} aria-hidden="true" />{source.label}<ArrowUpRight size={12} aria-hidden="true" /></a>
                  </li>)}
                </ul>
              </li>;
            })}
          </ol>
          {filteredRelationships.length === 0 && <p className="no-results">No relationships match this filter.</p>}
        </section>
      </div>
    </div>
  );
}
