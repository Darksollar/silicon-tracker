import { assetConnections, assetRoutes, mappedConnections } from './data/connections';
import { AssetComparison } from './components/AssetComparison';
import { ViewBoundary } from './components/ViewBoundary';
import Tour from './components/Tour';
import { ChevronDown, Compass, CirclePlay } from 'lucide-react';
import { geoDistance, geoInterpolate } from 'd3-geo';
import { BarChart3, BookOpen, Building2, Factory, Globe2, List, MemoryStick, Network, PanelRight, Search } from 'lucide-react';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
import type { Camera, Projection } from './globe/renderer';

const Methodology = lazy(() => import('./components/Methodology'));
const Investigations = lazy(() => import('./components/Investigations'));

type View = 'investigate' | 'atlas' | 'locations' | 'research' | 'memory' | 'buildout' | 'circular-financing' | 'pipeline' | 'methodology';
const CorporateBuildout = lazy(() => import('./components/CorporateBuildout'));
const CircularFinancing = lazy(() => import('./components/CircularFinancing'));
const ResearchDesk = lazy(() => import('./components/ResearchDesk'));
const MemoryDesk = lazy(() => import('./components/MemoryPrices'));

interface Route {
  view: View;
  topic: 'cash' | 'ram' | 'delivery' | null;
  layer: LayerId | null;
  site: string | null;
  projection: Projection;
  trace: boolean;
  traceId: string | null;
  connectionId: string | null;
  company: string;
  memory: string;
  buildout: BuildoutSelection | null;
  financing: FinancingSelection | null;
  project: string | null;
}

const pages = [
  { id: 'atlas', label: 'Atlas', icon: Globe2 },
  { id: 'locations', label: 'Assets', icon: List },
  { id: 'research', label: 'Companies', icon: BarChart3 },
  { id: 'memory', label: 'Memory', icon: MemoryStick },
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
  const topic = parameters.get('question');
  const view = requestedView === 'investigate' ? 'investigate' : requestedView === 'research' && parameters.get('panel') === 'buildout'
    ? 'buildout'
    : pages.find(page => page.id === requestedView)?.id ?? 'atlas';
  const layer = layers.find(entry => entry.id === parameters.get('layer'));
  const requestedChain = parameters.get('chain');
  const chain = traces?.find(item => item.id === requestedChain);
  const traceId = traces ? chain?.id ?? null : requestedChain || null;
  return {
    view,
    topic: view === 'investigate' && (topic === 'cash' || topic === 'ram' || topic === 'delivery') ? topic : null,
    layer: layer?.id ?? null,
    site: parameters.has('site') ? parameters.get('site') || null : layer ? null : chain?.mainSite ?? defaultSite,
    projection: parameters.get('projection') === 'flat' ? 'flat' : 'globe',
    trace: traceId !== null && parameters.get('trace') !== 'off',
    traceId,
    connectionId: parameters.get('link'),
    company: parameters.get('company') || 'tsmc',
    memory: view === 'memory' ? parameters.get('panel') ?? 'ram' : 'ram',
    buildout: view === 'buildout' ? readBuildoutSelection(parameters) : null,
    financing: view === 'circular-financing' ? readFinancingSelection(parameters) : null,
    project: view === 'pipeline' ? parameters.get('project') : null,
  };
}

function routeLink(route: Route) {
  const url = new URLSearchParams();
  if (route.view !== 'atlas') url.set('view', route.view);
  if (route.view === 'investigate' && route.topic) url.set('question', route.topic);
  if (route.layer) url.set('layer', route.layer);
  if (route.traceId || route.site !== defaultSite) url.set('site', route.site ?? '');
  if (route.projection !== 'globe') url.set('projection', route.projection);
  if (route.traceId && !route.trace) url.set('trace', 'off');
  if (route.view === 'research' && route.company !== 'tsmc') url.set('company', route.company);
  if (route.view === 'memory' && route.memory !== 'ram') url.set('panel', route.memory);
  if (route.view === 'buildout' && route.buildout) writeBuildoutSelection(url, route.buildout);
  if (route.view === 'circular-financing' && route.financing) writeFinancingSelection(url, route.financing);
  if (route.view === 'pipeline' && route.project) url.set('project', route.project);
  if (route.traceId) url.set('chain', route.traceId);
  if (route.connectionId) url.set('link', route.connectionId);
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
  if ((route.traceId && !route.trace) || route.layer || !route.connectionId || !dataset) return;
  if (!route.traceId) {
    const site = sites.get(route.site ?? '');
    if (!site) return;
    const edge = assetRoutes(site, assetConnections(site, sites, dataset.relationships), sites).find(e => e.id === route.connectionId);
    if (edge) return connectionCamera(edge.from.coordinates, edge.to.coordinates, route.projection);
    return;
  }
  const trace = dataset.traces.find(item => item.id === route.traceId);
  if (route.traceId && !trace?.relationships.includes(route.connectionId)) return;
  const relationship = dataset.relationships.find(edge => edge.id === route.connectionId);
  if (!relationship) return;
  const from = sites.get(relationship.from);
  const to = sites.get(relationship.to);
  if (from && to && (from.coordinates[0] !== to.coordinates[0] || from.coordinates[1] !== to.coordinates[1])) {
    return connectionCamera(from.coordinates, to.coordinates, route.projection);
  }
}

export function App({ provider }: { provider: AtlasDataProvider }) {
  const readComparison = () => new URLSearchParams(location.search).get('compare');
  const [comparison, setComparison] = useState(readComparison);
  function compare(id: string | null) {
    const url = new URL(location.href);
    if (id === null) url.searchParams.delete('compare');
    else url.searchParams.set('compare', id);
    window.history.replaceState(null, '', url);
    setComparison(id);
  }

  const [tour, setTour] = useState(false);
  function dismissTour() {
    setTour(false);
  }
  const [route, setRoute] = useState(readRoute);
  const [dataset, setDataset] = useState<AtlasDataset | null>(null);
  const [series, setSeries] = useState<MetricSeries[] | null>(null);
  const [seriesError, setSeriesError] = useState(false);
  const [requestedAssetMetrics, setRequestedAssetMetrics] = useState(false);
  const [failed, setFailed] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [focus, setFocus] = useState<Camera | null>(null);
  const [inspector, setInspector] = useState(() => readRoute().site !== null);
  const main = useRef<HTMLElement>(null);
  const changingView = useRef(false);
  const sites = useMemo(() => dataset?.facilities ?? [], [dataset]);
  const byId = useMemo(() => new Map(sites.map(site => [site.id, site])), [sites]);
  const visible = useMemo(() => route.layer ? sites.filter(site => site.layer === route.layer) : sites, [sites, route.layer]);
  const selected = byId.get(route.site ?? '') ?? null;
  const company = corporations.find(item => item.id === route.company) ?? corporations[0];
  const assetCompany = selected ? corporationFor(selected.organization) : undefined;
  const linked = useMemo(() => selected && dataset ? assetConnections(selected, byId, dataset.relationships) : [], [dataset, selected, byId]);
  const trace = dataset?.traces.find(item => item.id === route.traceId);
  const stage = trace?.stages.find(item => (item.site ?? endOfLife) === route.site) ?? null;
  const routesVisible = route.trace && !!trace && !route.layer;
  const [hideAssetLinks, setHideAssetLinks] = useState(false);
  const automatic = !route.layer && !trace && !route.connectionId && inspector && !!selected;
  const mapConnections = useMemo(() => {
    if (!dataset) return [];
    if (!trace && selected && (automatic || route.connectionId)) {
      const links = assetRoutes(selected, linked, byId);
      if (route.connectionId) return links.filter(link => link.id === route.connectionId);
      const lines = new Map<string, typeof links[number]>();
      for (const link of links) {
        const key = (link.from.id === selected.id ? link.to : link.from).coordinates.join(',');
        if (!lines.has(key) || link.scope === 'site') lines.set(key, link);
      }
      return [...lines.values()];
    }
    if (route.layer) return [];
    const ids = new Set(routesVisible && trace ? trace.relationships :
      !route.traceId && route.connectionId ? [route.connectionId] : []);
    return mappedConnections(dataset.relationships.filter(edge => ids.has(edge.id)), byId);
  }, [dataset, selected, automatic, linked, routesVisible, trace, byId, route.layer, route.traceId, route.connectionId]);
  const focusedConnection = mapConnections.find(edge => edge.id === route.connectionId);
  const displayedConnections = useMemo(() => automatic && hideAssetLinks ? [] : focusedConnection ? [focusedConnection] : mapConnections, [automatic, hideAssetLinks, focusedConnection, mapConnections]);
  const highlightedSites = useMemo(() => new Set(
    routesVisible && !focusedConnection ? trace?.stages.flatMap(stage => stage.site ? [stage.site] : []) : undefined,
  ), [routesVisible, focusedConnection, trace]);

  useEffect(() => {
    let current = true;
    void provider.load().then(data => {
      if (!current) return;
      const initial = readRoute(data.traces);
      setRoute(initial);
      setInspector(initial.site !== null);
      setDataset(data);
    }, () => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [provider]);

  const needsSeries = (route.view === 'investigate' && route.topic === 'cash') || route.view === 'research' || route.view === 'buildout' || requestedAssetMetrics;
  useEffect(() => {
    if (!needsSeries || series || seriesError) return;
    let current = true;
    void loadMetrics().then(data => { if (current) setSeries(data); }, () => { if (current) setSeriesError(true); });
    return () => { current = false; };
  }, [needsSeries, series, seriesError]);

  useEffect(() => {
    const title = route.view === 'investigate' ? 'Investigate' : route.view === 'research' ? company.name : route.view === 'atlas' ? 'Infrastructure Atlas' :
      route.view === 'methodology' ? 'Methodology' : pages.find(page => page.id === route.view)?.label;
    document.title = `Silicon Tracker — ${title}`;
  }, [route.view, company.name]);

  useLayoutEffect(() => {
    if (!changingView.current) return;
    changingView.current = false;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [route.view, route.topic]);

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
      setComparison(readComparison());
      setRoute(next);
      setInspector(next.site !== null);
      const site = byId.get(next.site ?? '');
      setFocus(linkedCamera(next, dataset, byId) ?? (site ? { center: site.coordinates, zoom: 1.13 } : null));
    };
    const shortcut = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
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
    setComparison(null);
    const currentLink = window.location.pathname + window.location.search;
    const nextUrl = new URL(routeLink(next), window.location.href);
    if (nextUrl.pathname + nextUrl.search !== currentLink) window.history.pushState(null, '', nextUrl);
    if (next.view !== route.view || next.topic !== route.topic) changingView.current = true;
    setRoute(next);
  }

  function changeView(view: View, event?: MouseEvent<HTMLAnchorElement>) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    event?.preventDefault();
    if (view === 'locations') setInspector(route.site !== null);
    navigate({ ...route, view });
  }

  function revealInspector(view: View) {
    requestAnimationFrame(() => {
      const panel = document.getElementById('location-details');
      panel?.focus({ preventScroll: true });
      if (matchMedia(view === 'atlas' ? '(max-width: 880px)' : '(max-width: 710px)').matches) {
        panel?.scrollIntoView({ block: 'start' });
      }
    });
  }

  function selectSite(site: Facility, origin: 'map' | 'directory' | 'search' | 'trace' | 'endpoint' | 'connection' | 'locate') {
    const layer = route.layer && route.layer !== site.layer ? null : route.layer;
    const view = origin === 'trace' || origin === 'search' || origin === 'locate' ? 'atlas' : route.view;
    setHideAssetLinks(false);
    const keepTrace = origin === 'trace' || origin === 'endpoint';
    navigate({ ...route, site: site.id, layer, view,
      traceId: keepTrace ? route.traceId : null, trace: keepTrace && route.trace,
      connectionId: keepTrace ? route.connectionId : null });
    setInspector(true);
    if (origin !== 'map') setFocus({ center: site.coordinates, zoom: origin === 'endpoint' ? 2.4 : 1.14 });
    if (origin === 'locate') window.scrollTo(0, 0);
    else if (origin !== 'endpoint') revealInspector(view);
  }

  function openStage(item: SupplyTrace['stages'][number]) {
    const site = byId.get(item.site ?? '');
    if (site) selectSite(site, 'trace');
    else {
      navigate({ ...route, site: endOfLife });
      setInspector(true);
      revealInspector('atlas');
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
    navigate({ ...route, site: null, connectionId: null });
    requestAnimationFrame(() => {
      const opener = route.view === 'locations'
        ? document.getElementById('asset-' + route.site) ?? document.getElementById('location-filter')
        : document.getElementById('open-inspector');
      opener?.focus();
    });
  }

  function setLayer(layer: LayerId | null) {
    if (layer && selected?.layer !== layer) {
      setInspector(false);
      navigate({ ...route, layer, site: null, traceId: null, trace: false, connectionId: null });
    } else {
      navigate({ ...route, layer, connectionId: layer ? null : route.connectionId });
    }
  }

  function openCompany(id: string) {
    navigate({ ...route, view: 'research', company: id });
  }

  const detailPanel = inspector && <LocationPanel
    onCompare={() => compare('')}
    key={route.site ?? 'none'} site={selected} profile={selected ? dataset?.profiles[selected.id] : undefined}
    onMapLink={edge => {
      const next = { ...route, view: 'atlas' as const, layer: null, trace: false, traceId: null, connectionId: edge };
      navigate(next);
      setFocus(linkedCamera(next, dataset, byId) ?? null);
      window.scrollTo(0, 0);
    }}
    stage={stage} related={linked} sites={byId} corporations={corporations} onSelect={site => selectSite(site, 'connection')}
    company={assetCompany} series={series?.filter(item => item.company === assetCompany?.id) ?? []}
    seriesStatus={seriesError ? 'error' : series ? 'ready' : 'loading'} onMetrics={() => setRequestedAssetMetrics(true)}
    onLocate={route.view === 'locations' ? site => selectSite(site, 'locate') : undefined}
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
          <div className="desk-actions">
          <button data-explore className="button" onClick={() => navigate({ ...route, view: 'investigate', topic: null })}>
            <Compass size={17} aria-hidden="true" /> Investigate
          </button>
          <button className="open-search" title="Search assets (Ctrl K)"  type="button" aria-label="Search assets" onClick={() => setSearchTrigger(value => value + 1)}>
            <Search size={17} aria-hidden="true" /><span>Search assets</span><kbd>Ctrl K</kbd>
          </button>
          </div>
        </div>
      </header>
      {tour && <Tour onClose={dismissTour} onExplore={() => {
        dismissTour();
        navigate({ ...route, view: 'investigate', topic: null });
      }} />}
      <main ref={main} id="main" tabIndex={-1} className={'content view-' + route.view}>
        <ViewBoundary key={route.view}>
          {failed ? (
            <div className="status-panel" role="alert"><h1>The asset dataset couldn't be loaded.</h1><button className="button" onClick={() => window.location.reload()}>Reload atlas</button></div>
          ) : !dataset ? (
            <div className="status-panel" role="status">Loading the atlas…</div>
          ) : route.view === 'investigate' ? (
            <Suspense fallback={<div className="status-panel">Opening research desk…</div>}>
              <Investigations key={location.search} topic={route.topic} series={series} error={seriesError}
                onTour={() => { window.scrollTo(0, 0); setTour(true); }}
                onChoose={topic => navigate({ ...route, topic })} />
            </Suspense>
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
          ) : route.view === 'memory' ? (
            <Suspense fallback={<div className="status-panel">Loading memory research…</div>}>
              <MemoryDesk panel={route.memory} onChange={memory => navigate({ ...route, memory })} />
            </Suspense>
          ) : route.view === 'research' ? (
            <Suspense fallback={<div className="status-panel" role="status">Loading company profiles…</div>}>
              <ResearchDesk company={company} series={series ?? []} pending={!series && !seriesError} error={seriesError}
                sites={sites} relationships={dataset.relationships} onCompany={openCompany} onAsset={site => selectSite(site, 'locate')} />
            </Suspense>
          ) : route.view === 'pipeline' ? (
            <ProjectPipeline key={route.project ?? 'all'} projects={dataCenterProjects} sites={sites} linkedProject={route.project}
              allProjectsHref={routeLink({ ...route, project: null })} onAsset={site => selectSite(site, 'locate')} />
          ) : route.view === 'methodology' ? (
            <Suspense fallback={<div className="status-panel" role="status">Opening methodology…</div>}>
              <Methodology dataset={dataset} companies={corporations.length} projects={dataCenterProjects.length} />
            </Suspense>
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
            <section className="atlas-view" aria-labelledby="atlas-title">
              <header className="atlas-heading" data-map-overlay>
                <h1 id="atlas-title">Infrastructure <span>Atlas</span></h1>
                <button className="button atlas-tour" onClick={() => setTour(true)}><CirclePlay size={16} /> Quick tour</button>
                <p><strong>{visible.length}</strong> mapped {visible.length === 1 ? 'asset' : 'assets'}</p>
              </header>
              <div className={'atlas-workspace' + (inspector ? ' has-inspector' : '')}>
                <div className="atlas-main">
                  <div className="atlas-map">
                    <div className="atlas-tools">
                      <AtlasLayers sites={sites} active={route.layer} onChange={setLayer} />
                      <div className="region-control" data-map-overlay>
                        <label htmlFor="atlas-region">Jump to region</label>
                        <select id="atlas-region" value="" onChange={event => { const region = regions.find(item => item.id === event.target.value); if (region) explore(region); }}>
                          <option value="">Regions</option>
                          {regions.map(region => <option key={region.id} value={region.id}>{region.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <AtlasCanvas sites={visible} selected={selected?.id ?? null} projection={route.projection}
                      setProjection={projection => navigate({ ...route, projection })} focus={focus} onSelect={site => selectSite(site, 'map')}
                      onList={() => changeView('locations')} connections={displayedConnections} automatic={automatic} focusedConnection={!!focusedConnection}
                      highlighted={highlightedSites} />
                    {inspector && selected && <button className="mobile-site" onClick={() => revealInspector('atlas')}>
                      <span>{selected.name}</span> Details <ChevronDown size={16} aria-hidden="true" />
                    </button>}
                    {!inspector && <button className="inspector-open button" id="open-inspector" data-map-overlay onClick={() => {
                      setInspector(true);
                      revealInspector('atlas');
                    }}><PanelRight size={17} aria-hidden="true" /> Asset inspector</button>}
                  </div>
                  {!trace && focusedConnection && <div className="single-route">
                    <span>{focusedConnection.scope === 'site' ? 'Site or zone' : 'Context'} · {focusedConnection.from.label} → {focusedConnection.to.label}</span>
                    <button className="button" onClick={() => focusConnection(null)}>Clear link</button>
                  </div>}
                  {!!dataset.traces.length && <TraceRail trace={trace} traces={dataset.traces} onTrace={switchTrace} selected={route.site} active={routesVisible}
                    automatic={automatic} hidden={hideAssetLinks} onToggleLinks={() => setHideAssetLinks(value => !value)}
                    onToggle={() => navigate({ ...route, trace: !routesVisible, layer: null })}
                    onStage={openStage} sites={byId} connections={mapConnections} focused={focusedConnection}
                    onConnection={focusConnection}
                    onEndpoint={site => selectSite(site, 'endpoint')} />}
                </div>
                {detailPanel}
              </div>
            </section>
          )}
        </ViewBoundary>
        <p className="screen-reader" aria-live="polite">{selected ? 'Selected asset: ' + selected.name : stage?.label ?? ''}</p>
      </main>
      {dataset && selected && comparison !== null && (route.view === 'atlas' || route.view === 'locations') &&
        <AssetComparison dataset={dataset} first={selected} second={comparison === selected.id ? undefined : byId.get(comparison)}
          onChange={site => compare(site?.id ?? '')} onClose={() => compare(null)}
          onOpen={site => selectSite(site, 'locate')} />}
      <SearchDialog sites={sites} onSelect={site => selectSite(site, 'search')} trigger={searchTrigger} />
    </>
  );
}
