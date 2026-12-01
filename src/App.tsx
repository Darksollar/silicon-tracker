import { geoDistance, geoInterpolate } from 'd3-geo';
import { BarChart3, BookOpen, Building2, Factory, Globe2, List, Network, PanelRight, Search } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import { AtlasCanvas } from './components/AtlasCanvas';
import { AtlasLayers } from './components/AtlasLayers';
import { LocationPanel } from './components/LocationPanel';
import { LocationList } from './components/LocationList';
import { SearchDialog } from './components/SearchDialog';
import { ProjectPipeline } from './components/ProjectPipeline';
import { dataCenterProjects } from './data/pipeline';
import { corporations, corporationFor, loadMetrics } from './data/corporations';
import type { MetricSeries } from './data/research-schema';
import { defaultBuildoutSelection, readBuildoutSelection, writeBuildoutSelection } from './data/buildout-selection';
import type { BuildoutSelection } from './data/buildout-selection';
import { defaultFinancingSelection, readFinancingSelection, writeFinancingSelection } from './data/financing-selection';
import type { FinancingSelection } from './data/financing-selection';
import { TraceRail } from './components/TraceRail';
import { layers, regions } from './data/catalog';
import type { AtlasDataProvider, AtlasDataset, Coordinates, Facility, LayerId, Region, SupplyTrace } from './data/schema';
import { wrapLongitude } from './globe/renderer';
import type { Camera, MapConnection, Projection } from './globe/renderer';

type View = 'atlas' | 'locations' | 'research' | 'buildout' | 'circular-financing' | 'pipeline' | 'methodology';
const CorporateBuildout = lazy(() => import('./components/CorporateBuildout'));
const CircularFinancing = lazy(() => import('./components/CircularFinancing'));
const ResearchDesk = lazy(() => import('./components/ResearchDesk'));

interface Route {
  view: View;
  layer: LayerId | null;
  site: string | null;
  projection: Projection;
  trace: boolean;
  traceId: string | null;
  connectionId: string | null;
  company: string;
  buildout: BuildoutSelection | null;
  financing: FinancingSelection | null;
  project: string | null;
}

const pages = [
  { id: 'atlas', label: 'Atlas', icon: Globe2 },
  { id: 'locations', label: 'Assets', icon: List },
  { id: 'research', label: 'Companies', icon: BarChart3 },
  { id: 'buildout', label: 'Corporate Buildout', icon: Building2 },
  { id: 'circular-financing', label: 'Circular Financing', icon: Network },
  { id: 'pipeline', label: 'Pipeline', icon: Factory },
  { id: 'methodology', label: 'Method', icon: BookOpen },
] as const;

const defaultSite = 'phoenix';
const endOfLife = 'end-of-life';

function readRoute(traces?: SupplyTrace[]): Route {
  const parameters = new URLSearchParams(window.location.search);
  const requestedView = parameters.get('view');
  const view = requestedView === 'research' && parameters.get('panel') === 'buildout'
    ? 'buildout'
    : pages.find(page => page.id === requestedView)?.id ?? 'atlas';
  const layer = layers.find(entry => entry.id === parameters.get('layer'));
  const requestedChain = parameters.get('chain');
  const chain = traces?.find(item => item.id === requestedChain);
  const traceId = traces ? chain?.id ?? null : requestedChain || null;
  return {
    view,
    layer: layer?.id ?? null,
    site: parameters.has('site') ? parameters.get('site') || null : chain?.mainSite ?? defaultSite,
    projection: parameters.get('projection') === 'flat' ? 'flat' : 'globe',
    trace: traceId !== null && parameters.get('trace') !== 'off',
    traceId,
    connectionId: traceId ? parameters.get('link') : null,
    company: parameters.get('company') || 'tsmc',
    buildout: view === 'buildout' ? readBuildoutSelection(parameters) : null,
    financing: view === 'circular-financing' ? readFinancingSelection(parameters) : null,
    project: view === 'pipeline' ? parameters.get('project') : null,
  };
}

function routeLink(route: Route) {
  const url = new URLSearchParams();
  if (route.view !== 'atlas') url.set('view', route.view);
  if (route.layer) url.set('layer', route.layer);
  if (route.traceId || route.site !== defaultSite) url.set('site', route.site ?? '');
  if (route.projection !== 'globe') url.set('projection', route.projection);
  if (route.traceId && !route.trace) url.set('trace', 'off');
  if (route.view === 'research' && route.company !== 'tsmc') url.set('company', route.company);
  if (route.view === 'buildout' && route.buildout) writeBuildoutSelection(url, route.buildout);
  if (route.view === 'circular-financing' && route.financing) writeFinancingSelection(url, route.financing);
  if (route.view === 'pipeline' && route.project) url.set('project', route.project);
  if (route.traceId) url.set('chain', route.traceId);
  if (route.traceId && route.connectionId) url.set('link', route.connectionId);
  return url.size ? '?' + url.toString() : window.location.pathname;
}

function connectionCamera(from: Coordinates, to: Coordinates, projection: Projection): Camera {
  if (projection === 'flat') {
    const longitudeSpan = wrapLongitude(to[0] - from[0]);
    const latitudeSpan = to[1] - from[1];
    const zoom = .68 / Math.max(Math.abs(longitudeSpan) / 360, Math.abs(latitudeSpan) / 180);
    return { center: [wrapLongitude(from[0] + longitudeSpan / 2), (from[1] + to[1]) / 2], zoom: Math.min(4, zoom) };
  }
  const zoom = .66 / Math.sin(geoDistance(from, to) / 2);
  return { center: geoInterpolate(from, to)(.5), zoom: Math.min(4, Math.max(.72, zoom)) };
}

function linkedCamera(route: Route, dataset: AtlasDataset | null, sites: Map<string, Facility>) {
  if (!route.trace || route.layer || !route.connectionId || !dataset) return;
  const trace = dataset.traces.find(item => item.id === route.traceId);
  if (!trace?.relationships.includes(route.connectionId)) return;
  const relationship = dataset.relationships.find(edge => edge.id === route.connectionId);
  if (!relationship) return;
  const from = sites.get(relationship.from);
  const to = sites.get(relationship.to);
  if (from && to && (from.coordinates[0] !== to.coordinates[0] || from.coordinates[1] !== to.coordinates[1])) {
    return connectionCamera(from.coordinates, to.coordinates, route.projection);
  }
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
  const trace = dataset?.traces.find(item => item.id === route.traceId);
  const stage = trace?.stages.find(item => (item.site ?? endOfLife) === route.site) ?? null;
  const routesVisible = route.trace && !!trace && !route.layer;
  const mapConnections = useMemo(() => {
    if (!routesVisible || !trace || !dataset) return [];
    const ids = new Set(trace.relationships);
    const corridors = new Map<string, MapConnection>();
    for (const edge of dataset.relationships) {
      if (!ids.has(edge.id)) continue;
      const from = byId.get(edge.from);
      const to = byId.get(edge.to);
      if (!from || !to || (from.coordinates[0] === to.coordinates[0] && from.coordinates[1] === to.coordinates[1])) continue;
      const scope = edge.scope === 'Site' || edge.scope === 'Facility' || edge.scope === 'Cloud zone' ? 'site' : 'context';
      const key = [from.id, to.id].sort().join('/');
      if (!corridors.has(key) || scope === 'site') corridors.set(key, { id: edge.id, from, to, scope });
    }
    return [...corridors.values()];
  }, [dataset, routesVisible, trace, byId]);
  const focusedConnection = mapConnections.find(edge => edge.id === route.connectionId);
  const displayedConnections = useMemo(() => focusedConnection ? [focusedConnection] : mapConnections, [focusedConnection, mapConnections]);
  const highlightedSites = useMemo(() => new Set(
    routesVisible && !focusedConnection ? trace?.stages.flatMap(stage => stage.site ? [stage.site] : []) : undefined,
  ), [routesVisible, focusedConnection, trace]);

  useEffect(() => {
    let current = true;
    void provider.load().then(data => {
      if (!current) return;
      setRoute(readRoute(data.traces));
      setDataset(data);
    }, () => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [provider]);

  useEffect(() => {
    if ((route.view !== 'research' && route.view !== 'buildout' && !assetCompany) || series || seriesError) return;
    let current = true;
    void loadMetrics().then(data => { if (current) setSeries(data); }, () => { if (current) setSeriesError(true); });
    return () => { current = false; };
  }, [route.view, assetCompany, series, seriesError]);

  useEffect(() => {
    const initial = readRoute(dataset?.traces);
    const camera = linkedCamera(initial, dataset, byId);
    if (camera) {
      setFocus(camera);
    } else {
      const site = byId.get(initial.site ?? '');
      if (site && site.id !== defaultSite) setFocus({ center: site.coordinates, zoom: 1.13 });
    }
  }, [byId, dataset]);

  useEffect(() => {
    const pop = () => {
      const next = readRoute(dataset?.traces);
      setRoute(next);
      setInspector(next.site !== null);
      const site = byId.get(next.site ?? '');
      setFocus(linkedCamera(next, dataset, byId) ?? (site ? { center: site.coordinates, zoom: 1.13 } : null));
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
  }, [byId, dataset]);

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

  function selectSite(site: Facility, origin: 'map' | 'directory' | 'search' | 'trace' | 'endpoint' | 'connection' | 'research') {
    const layer = route.layer && route.layer !== site.layer ? null : route.layer;
    const view = origin === 'trace' || origin === 'search' || origin === 'research' ? 'atlas' : route.view;
    navigate({ ...route, site: site.id, layer, view });
    setInspector(true);
    if (origin !== 'map') setFocus({ center: site.coordinates, zoom: origin === 'endpoint' ? 2.4 : 1.14 });
    if (origin !== 'endpoint' && matchMedia('(max-width: 710px)').matches) {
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

  function switchTrace(next: SupplyTrace | null) {
    if (!next) {
      navigate({ ...route, trace: false, traceId: null, connectionId: null, site: route.site === endOfLife ? null : route.site });
      if (route.site === endOfLife) setInspector(false);
      return;
    }
    const site = byId.get(next.mainSite);
    navigate({ ...route, view: 'atlas', layer: null, site: site?.id ?? route.site, trace: true, traceId: next.id, connectionId: null });
    if (site) {
      setInspector(true);
      setFocus({ center: site.coordinates, zoom: 1.08 });
    }
  }

  function focusConnection(connectionId: string | null) {
    navigate({ ...route, connectionId });
    const edge = mapConnections.find(item => item.id === connectionId);
    if (edge) setFocus(connectionCamera(edge.from.coordinates, edge.to.coordinates, route.projection));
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
          <a href={window.location.pathname} className="wordmark">
            <img src="/mark.svg" width="36" height="36" alt="" />
            <span>Silicon<span className="wordmark-light"> Tracker</span></span>
          </a>
          <nav aria-label="Main navigation" className="main-nav">
            {pages.map(({ id, label, icon: Icon }) => (
              <a key={id} href={routeLink({ ...route, view: id })} aria-current={route.view === id ? 'page' : undefined}
                aria-label={id === 'buildout' || id === 'circular-financing' ? label : undefined} onClick={event => changeView(id, event)}>
                <Icon size={16} aria-hidden="true" />
                <span>{id === 'buildout' ? <><span className="nav-buildout-prefix">Corporate </span>Buildout</> :
                  id === 'circular-financing' ? <><span className="nav-financing-prefix">Circular </span>Financing</> : label}</span>
              </a>
            ))}
          </nav>
          <button className="open-search" type="button" aria-label="Search assets" onClick={() => setSearchTrigger(value => value + 1)}>
            <Search size={17} aria-hidden="true" /><span>Search assets</span><kbd>Ctrl K</kbd>
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={'content view-' + route.view}>
        {failed ? (
          <div className="status-panel" role="alert"><h1>The asset dataset couldn't be loaded.</h1><button className="button" onClick={() => window.location.reload()}>Reload atlas</button></div>
        ) : !dataset ? (
          <div className="status-panel" role="status">Loading the atlas…</div>
        ) : route.view === 'circular-financing' ? (
          <Suspense fallback={<div className="status-panel" role="status">Loading financing relationships…</div>}>
            <CircularFinancing selection={route.financing ?? defaultFinancingSelection} sites={sites}
              onChange={financing => navigate({ ...route, financing })} />
          </Suspense>
        ) : route.view === 'buildout' ? (
          <Suspense fallback={<div className="status-panel" role="status">Loading corporate buildout…</div>}>
            <CorporateBuildout selection={route.buildout ?? defaultBuildoutSelection} series={series ?? []}
              pending={!series && !seriesError} error={seriesError} onChange={buildout => navigate({ ...route, buildout })} />
          </Suspense>
        ) : route.view === 'research' ? (
          <Suspense fallback={<div className="status-panel" role="status">Loading company profiles…</div>}>
            <ResearchDesk company={company} series={series ?? []} pending={!series && !seriesError} error={seriesError}
              sites={sites} relationships={dataset.relationships} onCompany={openCompany} onAsset={site => selectSite(site, 'research')} />
          </Suspense>
        ) : route.view === 'pipeline' ? (
          <ProjectPipeline key={route.project ?? 'all'} projects={dataCenterProjects} sites={sites} linkedProject={route.project}
            allProjectsHref={routeLink({ ...route, project: null })} onAsset={site => selectSite(site, 'research')} />
        ) : route.view === 'methodology' ? (
          <section className="methodology">
            <header className="method-heading">
              <div>
                <h1>Atlas methodology</h1>
                <p>Silicon Tracker maps {sites.length} assets and {dataset.relationships.length} documented relationships. Asset coordinates indicate a site, a city, a cloud zone, or an organization’s reference point, as labeled in the inspector.</p>
              </div>
              <button className="button" onClick={() => changeView('locations')}>Browse assets</button>
            </header>
            <div className="method-grid">
              <section>
                <h2>Reading the routes</h2>
                <p>Choose a supply chain in the atlas to see its routes. Solid cyan lines mark disclosures tied to a facility, site or cloud zone. Dashed magenta lines show company, product or market context. Choose a mapped relationship to isolate its great-circle arc and identify both endpoints. The source behind each relationship explains what the evidence establishes about shipments or availability.</p>
              </section>
              <section>
                <h2>Evidence labels and source dates</h2>
                <p>Every numeric observation carries its evidence type, unit, scope, source publication or filing date, and source URL. Reported values come directly from an issuer or industry publisher; derived values include a calculation note and supporting filing; guidance is forward-looking; announced labels a company milestone statement; and estimate is reserved for external estimates. A source date is the document date, not the quarter being measured.</p>
              </section>
              <section>
                <h2>Independent estimates</h2>
                <p>Company research plots comparable observations from each outside publisher. Diamonds mark estimates of past periods, triangles mark forecasts, and capped bars show the range the publisher gave. An arrow marks a published lower bound. Switch observations to see the publication date and methodology. Forecast labels reflect what the publisher knew at the time.</p>
              </section>
              <section>
                <h2>Data-center project pipeline</h2>
                <p>The pipeline tracks publicly identified projects and shows each source's latest supported stage: announced, permitted, under construction, energized, or operating. Multi-campus totals remain regional totals, separate power generation is not reported as IT load, and missing site-level capacity stays undisclosed. Stage dates are shown separately from announcement dates.</p>
              </section>
              <section>
                <h2>HBM disclosure timeline</h2>
                <p>The timeline records dated company statements about HBM samples, production status, and shipment ramps. Its entries are categorical milestones, not memory-unit output counts, shipment totals, or fab capacity. Targets and ramp plans remain labeled as guidance.</p>
              </section>
              <section>
                <h2>Memory capacity and contract signals</h2>
                <p>Memory entries distinguish reported capacity coverage, facility investment, product milestones, and customer commitments. A company-wide capacity or contract figure is explicitly marked as not HBM-specific when the source does not allocate it to HBM. Cash deposits are not treated as contract value, and announced fab investment is not presented as output capacity.</p>
              </section>
              <section>
                <h2>Reading the asset records</h2>
                <p>Inputs and outputs describe the activity. Named suppliers, customers, contracts and sites require separate evidence. Announced targets stay tagged as guidance. Photographs retain their location, date, and attribution.</p>
              </section>
              <section>
                <h2>Cartography and access</h2>
                <p>The atlas uses an orthographic globe and an equirectangular flat map. The asset directory provides a list of the same locations. Both projections use <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth geography</a>.</p>
              </section>
            </div>
            <section className="method-traces">
              <h2>From silicon to cloud</h2>
              <div className="method-grid">
                {dataset.traces.map(item => <section key={item.id}><h3>{item.name}</h3><p>{item.summary}</p></section>)}
              </div>
            </section>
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
          <div className={'atlas-workspace' + (inspector ? ' has-inspector' : '')} data-chain={!!trace}>
            <AtlasCanvas sites={visible} selected={selected?.id ?? null} projection={route.projection}
              setProjection={projection => navigate({ ...route, projection })} focus={focus} onSelect={site => selectSite(site, 'map')}
              onList={() => changeView('locations')} connections={displayedConnections} focusedConnection={!!focusedConnection}
              highlighted={highlightedSites} reserveInspector={inspector} />
            <div className="atlas-tools">
              <div className="atlas-heading" data-map-overlay><h1>Infrastructure Atlas</h1><p>{visible.length} mapped assets</p></div>
              <AtlasLayers active={route.layer} onChange={setLayer} />
              <div className="region-control" data-map-overlay>
                <label htmlFor="atlas-region">Jump to region</label>
                <select id="atlas-region" value="" onChange={event => { const region = regions.find(item => item.id === event.target.value); if (region) explore(region); }}>
                  <option value="">Regions</option>
                  {regions.map(region => <option key={region.id} value={region.id}>{region.name}</option>)}
                </select>
              </div>
            </div>
            {!inspector && <button className="inspector-open button" id="open-inspector" data-map-overlay onClick={() => setInspector(true)}><PanelRight size={17} /> Asset inspector</button>}
            {!!dataset.traces.length && <TraceRail trace={trace} traces={dataset.traces} onTrace={switchTrace} selected={route.site} active={routesVisible}
              onToggle={() => navigate({ ...route, trace: !routesVisible, layer: null })}
              onStage={openStage} sites={byId} connections={mapConnections} focused={focusedConnection}
              onConnection={focusConnection}
              onEndpoint={site => selectSite(site, 'endpoint')} />}
            {detailPanel}
          </div>
        )}
        <p className="screen-reader" aria-live="polite">{selected ? 'Selected asset: ' + selected.name : stage?.label ?? ''}</p>
      </main>
      <SearchDialog sites={sites} onSelect={site => selectSite(site, 'search')} trigger={searchTrigger} />
    </>
  );
}
