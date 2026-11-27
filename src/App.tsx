import { BarChart3, BookOpen, Factory, Globe2, List, PanelRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import { AtlasCanvas } from './components/AtlasCanvas';
import { AtlasLayers } from './components/AtlasLayers';
import { LocationPanel } from './components/LocationPanel';
import { LocationList } from './components/LocationList';
import { SearchDialog } from './components/SearchDialog';
import { ResearchDesk } from './components/ResearchDesk';
import { ProjectPipeline } from './components/ProjectPipeline';
import { dataCenterProjects } from './data/pipeline';
import { corporations, corporationFor, loadMetrics } from './data/corporations';
import type { MetricSeries } from './data/research-schema';
import { TraceRail } from './components/TraceRail';
import { layers, regions } from './data/catalog';
import type { AtlasDataProvider, AtlasDataset, Facility, LayerId, Region, SupplyTrace } from './data/schema';
import type { Camera, Projection } from './globe/renderer';

type View = 'atlas' | 'locations' | 'research' | 'pipeline' | 'methodology';

interface Route {
  view: View;
  layer: LayerId | null;
  site: string | null;
  projection: Projection;
  trace: boolean;
  traceId: string;
  company: string;
}

const pages = [
  { id: 'atlas', label: 'Atlas', icon: Globe2 },
  { id: 'locations', label: 'Assets', icon: List },
  { id: 'research', label: 'Companies', icon: BarChart3 },
  { id: 'pipeline', label: 'Pipeline', icon: Factory },
  { id: 'methodology', label: 'Method', icon: BookOpen },
] as const;

const defaultSite = 'phoenix';
const endOfLife = 'end-of-life';

function readRoute(): Route {
  const parameters = new URLSearchParams(window.location.search);
  const view = parameters.get('view');
  const layer = layers.find(entry => entry.id === parameters.get('layer'));
  return {
    view: view === 'locations' || view === 'methodology' || view === 'research' || view === 'pipeline' ? view : 'atlas',
    layer: layer?.id ?? null,
    site: parameters.has('site') ? parameters.get('site') || null : defaultSite,
    projection: parameters.get('projection') === 'flat' ? 'flat' : 'globe',
    trace: parameters.get('trace') !== 'off',
    traceId: parameters.get('chain') || 'blackwell',
    company: parameters.get('company') || 'tsmc',
  };
}

function routeLink(route: Route) {
  const url = new URLSearchParams();
  if (route.view !== 'atlas') url.set('view', route.view);
  if (route.layer) url.set('layer', route.layer);
  if (route.site !== defaultSite) url.set('site', route.site ?? '');
  if (route.projection !== 'globe') url.set('projection', route.projection);
  if (!route.trace) url.set('trace', 'off');
  if (route.view === 'research' && route.company !== 'tsmc') url.set('company', route.company);
  if (route.traceId !== 'blackwell') url.set('chain', route.traceId);
  return url.size ? '?' + url.toString() : window.location.pathname;
}

export function App({ provider }: { provider: AtlasDataProvider }) {
  const [route, setRoute] = useState(readRoute);
  const [dataset, setDataset] = useState<AtlasDataset | null>(null);
  const [series, setSeries] = useState<MetricSeries[] | null>(null);
  const [seriesError, setSeriesError] = useState(false);
  const [failed, setFailed] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [focus, setFocus] = useState<Camera | null>(null);
  const [inspector, setInspector] = useState(() => readRoute().site !== null);
  const sites = useMemo(() => dataset?.facilities ?? [], [dataset]);
  const byId = useMemo(() => new Map(sites.map(site => [site.id, site])), [sites]);
  const visible = useMemo(() => route.layer ? sites.filter(site => site.layer === route.layer) : sites, [sites, route.layer]);
  const selected = byId.get(route.site ?? '') ?? null;
  const company = corporations.find(item => item.id === route.company) ?? corporations[0];
  const assetCompany = selected ? corporationFor(selected.organization) : undefined;
  const linked = useMemo(() => dataset?.relationships.filter(edge => edge.from === route.site || edge.to === route.site) ?? [], [dataset, route.site]);
  const trace = dataset?.traces.find(item => item.id === route.traceId) ?? dataset?.traces[0];
  const stage = trace?.stages.find(item => (item.site ?? endOfLife) === route.site) ?? null;
  const mapConnections = useMemo(() => {
    if (!route.trace || route.layer || !trace || !dataset) return [];
    const ids = new Set(trace.relationships);
    return dataset.relationships.flatMap(edge => {
      const from = byId.get(edge.from);
      const to = byId.get(edge.to);
      return ids.has(edge.id) && from && to ? [{ from: from.coordinates, to: to.coordinates, contextual: edge.scope === 'Company' }] : [];
    });
  }, [dataset, route.trace, route.layer, trace, byId]);

  useEffect(() => {
    let current = true;
    void provider.load().then(data => { if (current) setDataset(data); }, () => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [provider]);

  useEffect(() => {
    if ((route.view !== 'research' && !assetCompany) || series || seriesError) return;
    let current = true;
    void loadMetrics().then(data => { if (current) setSeries(data); }, () => { if (current) setSeriesError(true); });
    return () => { current = false; };
  }, [route.view, assetCompany, series, seriesError]);

  useEffect(() => {
    const initial = byId.get(readRoute().site ?? '');
    if (initial && initial.id !== defaultSite) setFocus({ center: initial.coordinates, zoom: 1.13 });
  }, [byId]);

  useEffect(() => {
    const pop = () => {
      const next = readRoute();
      setRoute(next);
      setInspector(next.site !== null);
      const site = byId.get(next.site ?? '');
      setFocus(site ? { center: site.coordinates, zoom: 1.13 } : null);
    };
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchTrigger(value => value + 1);
      }
    };
    window.addEventListener('popstate', pop);
    window.addEventListener('keydown', shortcut);
    return () => {
      window.removeEventListener('popstate', pop);
      window.removeEventListener('keydown', shortcut);
    };
  }, [byId]);

  function navigate(next: Route) {
    const currentLink = window.location.pathname + window.location.search;
    const nextUrl = new URL(routeLink(next), window.location.href);
    if (nextUrl.pathname + nextUrl.search !== currentLink) window.history.pushState(null, '', nextUrl);
    setRoute(next);
  }

  function changeView(view: View, event?: MouseEvent<HTMLAnchorElement>) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    event?.preventDefault();
    if (view === 'locations') setInspector(true);
    navigate({ ...route, view });
  }

  function selectSite(site: Facility, origin: 'map' | 'directory' | 'search' | 'trace' | 'connection' | 'research') {
    const layer = route.layer && route.layer !== site.layer ? null : route.layer;
    const view = origin === 'trace' || origin === 'search' || origin === 'research' ? 'atlas' : route.view;
    navigate({ ...route, site: site.id, layer, view });
    setInspector(true);
    if (origin !== 'map') setFocus({ center: site.coordinates, zoom: 1.14 });
    if (matchMedia('(max-width: 710px)').matches) {
      requestAnimationFrame(() => document.getElementById('location-details')?.scrollIntoView({ block: 'start' }));
    }
  }

  function openStage(item: SupplyTrace['stages'][number]) {
    const site = byId.get(item.site ?? '');
    if (site) selectSite(site, 'trace');
    else {
      navigate({ ...route, site: endOfLife });
      setInspector(true);
      if (matchMedia('(max-width: 710px)').matches) requestAnimationFrame(() => document.getElementById('location-details')?.scrollIntoView({ block: 'start' }));
    }
  }

  function switchTrace(next: SupplyTrace) {
    const site = byId.get(next.mainSite);
    if (!site) return;
    navigate({ ...route, view: 'atlas', layer: null, site: site.id, trace: true, traceId: next.id });
    setInspector(true);
    setFocus({ center: site.coordinates, zoom: 1.08 });
  }

  function explore(region: Region) {
    setFocus({ center: region.coordinates, zoom: 1.11 });
  }

  function closeInspector() {
    setInspector(false);
    navigate({ ...route, site: null });
    requestAnimationFrame(() => document.getElementById('open-inspector')?.focus({ preventScroll: true }));
  }

  function setLayer(layer: LayerId | null) {
    navigate({ ...route, layer });
  }

  function openCompany(id: string) {
    navigate({ ...route, view: 'research', company: id });
  }

  const detailPanel = inspector && <LocationPanel
    key={route.site ?? 'none'} site={selected} profile={selected ? dataset?.profiles[selected.id] : undefined}
    stage={stage} related={linked} sites={byId} corporations={corporations} onSelect={site => selectSite(site, 'connection')}
    company={assetCompany} series={series?.filter(item => item.company === assetCompany?.id) ?? []}
    onCompany={openCompany} onClose={closeInspector} onBrowse={() => changeView('locations')}
  />;

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="header-inner">
          <a href={routeLink({ ...route, view: 'atlas' })} className="wordmark" onClick={event => changeView('atlas', event)}>
            <img src="/mark.svg" width="36" height="36" alt="" />
            <span>Silicon<span className="wordmark-light"> Tracker</span></span>
          </a>
          <nav aria-label="Main navigation" className="main-nav">
            {pages.map(({ id, label, icon: Icon }) => (
              <a key={id} href={routeLink({ ...route, view: id })} aria-current={route.view === id ? 'page' : undefined} onClick={event => changeView(id, event)}>
                <Icon size={16} aria-hidden="true" /><span>{label}</span>
              </a>
            ))}
          </nav>
          <button className="open-search" type="button" onClick={() => setSearchTrigger(value => value + 1)}>
            <Search size={17} aria-hidden="true" /><span>Search assets</span><kbd>Ctrl K</kbd>
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={'content view-' + route.view}>
        {failed ? (
          <div className="status-panel" role="alert"><h1>The asset dataset couldn't be loaded.</h1><button className="button" onClick={() => window.location.reload()}>Reload atlas</button></div>
        ) : !dataset ? (
          <div className="status-panel" role="status">Loading the atlas…</div>
        ) : route.view === 'research' ? (
          <ResearchDesk company={company} series={series ?? []} pending={!series && !seriesError} error={seriesError}
            sites={sites} relationships={dataset.relationships} onCompany={openCompany} onAsset={site => selectSite(site, 'research')} />
        ) : route.view === 'pipeline' ? (
          <ProjectPipeline projects={dataCenterProjects} sites={sites} onAsset={site => selectSite(site, 'research')} />
        ) : route.view === 'methodology' ? (
          <section className="methodology">
            <h1>Atlas methodology</h1>
            <p>Silicon Tracker maps {sites.length} assets and {dataset.relationships.length} documented relationships. Asset coordinates indicate a site, a city, a cloud zone, or an organization’s reference point, as labeled in the inspector.</p>
            <h2>From silicon to cloud</h2>
            {dataset.traces.map(item => <p key={item.id}><strong>{item.name}.</strong> {item.summary}</p>)}
            <h2>Reading the routes</h2>
            <p>Solid lines denote a disclosure tied to a facility or cloud zone. Dashed lines show company relationships and packaging context. The routes are great-circle connections between documented references. Each relationship names its scope, sources and remaining gaps.</p>
            <h2>Evidence labels and source dates</h2>
            <p>Every numeric observation carries its evidence type, unit, scope, source publication or filing date, and source URL. Reported values come directly from an issuer or industry publisher; derived values include a calculation note and supporting filing; guidance is forward-looking; announced labels a company milestone statement; and estimate is reserved for external estimates. A source date is the document date, not the quarter being measured.</p>
            <h2>HBM disclosure timeline</h2>
            <p>The timeline records dated company statements about HBM samples, production status, and shipment ramps. Its entries are categorical milestones, not memory-unit output counts, shipment totals, or fab capacity. Targets and ramp plans remain labeled as guidance.</p>
            <h2>Memory capacity and contract signals</h2>
            <p>Memory entries distinguish reported capacity coverage, facility investment, product milestones, and customer commitments. A company-wide capacity or contract figure is explicitly marked as not HBM-specific when the source does not allocate it to HBM. Cash deposits are not treated as contract value, and announced fab investment is not presented as output capacity.</p>
            <h2>Data-center project pipeline</h2>
            <p>The pipeline tracks publicly identified projects and shows each source's latest supported stage: announced, permitted, under construction, energized, or operating. Multi-campus totals remain regional totals, separate power generation is not reported as IT load, and missing site-level capacity stays undisclosed. Stage dates are shown separately from announcement dates.</p>
            <h2>Reading the asset records</h2>
            <p>Inputs and outputs describe the activity. Named suppliers, customers, contracts and sites require separate evidence. Announced targets stay tagged as guidance. Photographs retain their location, date, and attribution.</p>
            <h2>Cartography and access</h2>
            <p>The globe uses an orthographic projection and the flat map uses an equirectangular projection. Both use <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth geography</a>. Use the asset directory to browse the full dataset without interacting with the map.</p>
            <button className="button" onClick={() => changeView('locations')}>Browse assets</button>
          </section>
        ) : route.view === 'locations' ? (
          <div className={'directory-workspace' + (inspector ? ' has-inspector' : '')}>
            <div className="directory-pane">
              <div className="directory-heading"><h1>Asset directory</h1><span className="mono">{visible.length} assets</span></div>
              <AtlasLayers active={route.layer} onChange={setLayer} />
              <LocationList sites={visible} selected={selected?.id ?? null} onSelect={site => selectSite(site, 'directory')} />
            </div>
            {detailPanel}
          </div>
        ) : (
          <div className={'atlas-workspace' + (inspector ? ' has-inspector' : '')}>
            <AtlasCanvas sites={visible} selected={selected?.id ?? null} projection={route.projection}
              setProjection={projection => navigate({ ...route, projection })} focus={focus} onSelect={site => selectSite(site, 'map')}
              onList={() => changeView('locations')} connections={mapConnections} reserveInspector={inspector} />
            <div className="atlas-tools">
              <div className="atlas-heading"><h1>Infrastructure Atlas</h1><p>{visible.length} mapped assets <span>·</span> {dataset.relationships.length} relationships</p></div>
              <AtlasLayers active={route.layer} onChange={setLayer} />
              <div className="region-control">
                <label htmlFor="atlas-region">Jump to region</label>
                <select id="atlas-region" value="" onChange={event => { const region = regions.find(item => item.id === event.target.value); if (region) explore(region); }}>
                  <option value="">Regions</option>
                  {regions.map(region => <option key={region.id} value={region.id}>{region.name}</option>)}
                </select>
              </div>
              {route.trace && !route.layer && <div className="map-key"><span><i /> Site or zone link</span><span><i /> Company or context</span></div>}
            </div>
            {!inspector && <button className="inspector-open button" id="open-inspector" onClick={() => setInspector(true)}><PanelRight size={17} /> Asset inspector</button>}
            {trace && <TraceRail trace={trace} traces={dataset.traces} onTrace={switchTrace} selected={route.site} active={route.trace && !route.layer}
              onToggle={() => navigate({ ...route, trace: !route.trace || !!route.layer, layer: null })}
              onStage={openStage} sites={byId} />}
            {detailPanel}
          </div>
        )}
        <p className="screen-reader" aria-live="polite">{selected ? 'Selected asset: ' + selected.name : stage?.label ?? ''}</p>
      </main>
      <SearchDialog sites={sites} onSelect={site => selectSite(site, 'search')} trigger={searchTrigger} />
    </>
  );
}
