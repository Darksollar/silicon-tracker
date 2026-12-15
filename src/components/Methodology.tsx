import { useEffect } from 'react';
import { ArrowUpRight, Globe2, BookOpen, ChartNoAxesCombined, MemoryStick, Network, Factory, Route, Compass } from 'lucide-react';
import type { AtlasDataset } from '../data/schema';
import './Methodology.css';

const sections = [
  ['map', 'Map & routes', Globe2],
  ['evidence', 'Evidence & dates', BookOpen],
  ['companies', 'Companies & buildout', ChartNoAxesCombined],
  ['memory', 'Memory & storage', MemoryStick],
  ['financing', 'Financing', Network],
  ['projects', 'Projects & power', Factory],
  ['traces', 'Supply chains', Route],
  ['investigations', 'Investigations', Compass],
] as const;

const evidence = [
  ['Reported', 'A source gives the figure directly. Check whether it covers one site, a business segment or the whole company.'],
  ['Derived', 'The tracker calculates a value from cited inputs. Open the calculation to check its units and assumptions.'],
  ['Guidance', 'Management describes a target or expected result. Check later disclosures to see what happened.'],
  ['Announced', 'A company describes a plan, agreement or milestone. Check which step it says it completed.'],
  ['Estimate', 'An outside publisher estimates a historical value or forecasts a future one. Check its method and publication date.'],
];

export default function Methodology({ dataset, companies, projects }: {
  dataset: AtlasDataset; companies: number; projects: number;
}) {
  const { facilities, relationships, traces } = dataset;
  const counts = [
    ['Mapped assets', facilities.length], ['Relationships', relationships.length],
    ['Supply chains', traces.length], ['Company profiles', companies], ['Projects', projects],
  ];

  // The route and its data load after the browser first tries to resolve the fragment.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);

  return <section className="methodology" id="method-top">
    <header className="method-heading">
      <div className="company-kicker"><BookOpen size={16} /> Guide updated · December 14, 2026</div>
      <h1>Atlas methodology</h1>
      <p>Follow a chip, a contract or a construction project back to its source. Start with what the source identifies, then check the date, the unit and how much of the supply chain it covers.</p>
      <dl>{counts.map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
    </header>
    <div className="method-layout">
      <nav aria-label="Methodology sections">
        {sections.map(([id, title, Icon]) => <a key={id} href={'#' + id}><Icon size={16} />{title}</a>)}
      </nav>
      <div className="method-body">
        <article id="map">
          <h2>What a map pin tells you</h2>
          <p>The Atlas and asset directory cover the same records. A numbered marker groups nearby assets at the current zoom. Select it to see individual records. The collection covers selected public disclosures, so a blank area can mean a gap in coverage.</p>
          <div className="method-actions">
            <a href="?view=atlas">Open Atlas <ArrowUpRight size={16} /></a>
            <a href="?view=locations">Browse assets <ArrowUpRight size={16} /></a>
          </div>
          <h3>Check location precision</h3>
          <p><strong>Campus</strong> places a facility on its grounds. <strong>City</strong> and <strong>Regional</strong> give an approximate location. A <strong>Cloud zone</strong> indicates service availability, while a <strong>Company reference</strong> locates an organization. Neither identifies the building that houses a particular server.</p>
          <p>Read Inputs and Outputs as descriptions of the work at a site. For a named supplier, customer or contract, check Connections and Sources. Photo captions identify the scene and credit the photographer. Construction photos show the site at the time of capture.</p>
          <h3>What counts as a connection?</h3>
          <p>The Atlas counts distinct relationship records. The same partners may have several agreements. The Connections tab also shows company context across an operator’s sites. Each shared record counts once in the Atlas total. Financing records appear separately and can describe the same deal.</p>
          <p>Check the source and scope on each card. Historical supplier awards establish past business, product compatibility describes technical support and plans can change. Treat market estimates and inferred context as uncertain. Show link on Atlas isolates a record. Dashed lines from the selected pin can show its operator’s relationships. A magenta square represents an approximate headquarters city when the other party is a company.</p>
          <h3>Read the lines</h3>
          <div className="method-key">
            <p><i className="site-route" aria-hidden="true" /><strong>Solid cyan</strong> connects a disclosure to a facility, site or cloud zone.</p>
            <p><i className="context-route" aria-hidden="true" /><strong>Dashed magenta</strong> links companies, products or markets. The exact handoff can remain unknown.</p>
          </div>
          <p>Select an asset to draw its mapped connections. Hide links clears the lines until you select another asset. Choose a supply chain to explore its routes instead. The arc shows the shortest path on a sphere. Actual transport routes and individual shipments require separate evidence.</p>
          <p>A trace draws one arc per asset pair, favoring site evidence when records overlap. Overlapping links can share a line. Short links curve away from their markers for visibility. Layer filters hide chain routes. Individual asset links can still extend to other layers. These choices explain why the line count can differ from the relationship count.</p>
          <h3>Map sources</h3>
          <p>The orthographic globe and equirectangular flat map use <a href="https://www.naturalearthdata.com/">Natural Earth</a> geography. The globe also uses a color-adjusted <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">NASA Black Marble 2016</a> image. Night lights provide historical context. Their brightness cannot measure a facility’s power use or current activity.</p>
        </article>
        <article id="evidence">
          <h2>How to check a claim</h2>
          <p>Open a figure’s evidence panel or an asset’s Sources tab. Match the claim to the original filing, company statement, public record or publisher’s method. Check the label before comparing two values.</p>
          <dl className="method-evidence">{evidence.map(([label, meaning]) => <div key={label}><dt>{label}</dt><dd>{meaning}</dd></div>)}</dl>
          <h3>Which date matters?</h3>
          <p>The measurement period tells you when activity occurred. The filing or publication date tells you when a source disclosed it. A transaction date marks the deal, and an access date records when someone checked the source. Some records lack a publication date. Leave it unknown even if another date is available.</p>
          <p>The update date above applies to this guide. Each collection has its own reporting window. Missing values and undisclosed amounts remain unknown. Counting them as zero would distort comparisons.</p>
        </article>
        <article id="companies">
          <h2>Compare the same period and scope</h2>
          <p>In <a href="?view=research">Companies</a>, select a point to check its period, unit and source. A company’s fiscal year can start in a different month from the calendar year. For example, Microsoft’s first fiscal quarter ends in September, the third calendar quarter.</p>
          <h3>Quarterly calculations</h3>
          <p>When a filing gives cumulative cash flows, subtract the previous cumulative figure from the same fiscal year. For the fourth quarter, subtract nine months from the full year. A balance sheet figure already measures a single date.</p>
          <p><a href="?view=buildout">Corporate Buildout</a> aligns Alphabet, Amazon, Meta and Microsoft by calendar dates. Their consolidated figures include businesses outside AI. Check each company’s definition of capital spending before comparing totals.</p>
          <aside><strong>Cash remaining after investment</strong><p>Operating cash flow minus cash capital spending gives the balance before finance lease principal payments. For example, $12 billion in operating cash flow and $9 billion in spending leave $3 billion. This calculation alone cannot identify which projects the company financed.</p></aside>
          <h3>Independent estimates</h3>
          <p>Compare observations from the same publisher and series. Diamonds mark estimates of past periods, triangles mark forecasts, capped bars show published ranges and arrows mark lower bounds. Two estimates for one period can reflect revisions. Check which version was available on the date you are studying.</p>
        </article>
        <article id="memory">
          <h2>Separate retail prices from factory output</h2>
          <p><a href="?view=memory">RAM prices</a> compare estimated US retail prices for 32 GB desktop kits. The publisher reconstructed monthly averages from shopping charts. The mix of kits and promotions can change. November 2026 covers only November 1–22.</p>
          <aside><strong>Reading the index</strong><p>Divide each kit’s monthly price by its own January 2025 price and multiply by 100. An index of 150 means a 50% increase. Switch to dollars to compare what the two kits cost.</p></aside>
          <p><a href="?view=memory&panel=ssd">SSD prices</a> compare two quotes per model. The percentage change is the later quote divided by the earlier quote, minus one, multiplied by 100. For example, a change from $109.99 to $199.99 works out to an 81.8% increase. The two quotes leave prices between those dates unknown.</p>
          <h3>High-bandwidth memory (HBM)</h3>
          <p>The <a href="?view=memory&panel=hbm">HBM timeline</a> separates samples, production and shipment ramps. A milestone gives no unit count unless the source provides one. A target remains guidance until a later disclosure confirms progress.</p>
          <p>In <a href="?view=memory&panel=capacity">Capacity &amp; contracts</a>, check whether the figure covers HBM specifically or all memory. A deposit records an up-front payment. Check the agreement for the full contract value. A fab investment measures spending, while output requires a production measure.</p>
        </article>
        <article id="financing">
          <h2>What a financing loop establishes</h2>
          <p>In <a href="?view=circular-financing">Circular Financing</a>, select an arrow to inspect the obligation, purchase, investment or transfer of rights behind it. A pair of companies can have several agreements with different dates and conditions.</p>
          <aside><strong>Example · An investor becomes a supplier</strong><p>One company invests in another. The second company later orders equipment from the first. The two records establish a relationship in both directions. Tracing the original dollars would require evidence of how the recipient used the funds.</p></aside>
          <p>Keep paid amounts, purchase commitments, guarantees, securities rights and recognized revenue separate. Check for the same agreement in both parties’ filings before adding values. A contract ceiling states a maximum exposure, and actual payments may be lower.</p>
        </article>
        <article id="projects">
          <h2>From announcement to operation</h2>
          <p>The <a href="?view=pipeline">Pipeline</a> covers named campuses and defined multi-campus programs identified by companies, operators or public authorities. Each project stays at the latest stage supported by the reviewed sources. Check the stage date separately from the original announcement.</p>
          <ol className="method-stages">{['Announced', 'Permitted', 'Under construction', 'Energized', 'Operating'].map(stage => <li key={stage}>{stage}</li>)}</ol>
          <p>Energization means power is available. A facility can still be commissioning equipment. Even an operating first phase can represent only part of a campus plan. Keep regional totals at regional scope and distinguish generation capacity, contracted power and IT load.</p>
          <h3>Electricity context</h3>
          <p>The <a href="?view=investigate&question=delivery">delivery investigation</a> pairs project milestones with <a href="https://www.eia.gov/electricity/data/state/">US Energy Information Administration</a> data. Megawatts measure power. Kilowatt-hours measure energy over time. State retail sales and average prices cannot establish a site’s tariff, peak demand or effect on local bills. Weather, fuel prices and other customers also influence the figures.</p>
        </article>
        <article id="traces">
          <h2>Follow a supply chain</h2>
          <p>Each trace groups related disclosures into stages. Inputs can converge at the same stage. An undisclosed step marks a gap in the public record.</p>
          <div className="method-traces">{traces.map(trace =>
            <a key={trace.id} href={'?chain=' + encodeURIComponent(trace.id)}>
              <span>{trace.name}<ArrowUpRight size={17} /></span>
              <small>{trace.summary}</small>
            </a>)}</div>
        </article>
        <article id="investigations">
          <h2>Make your findings reproducible</h2>
          <p>In <a href="?view=investigate">Investigate</a>, record the comparison dates, units, filters and source links. Change one assumption at a time and note whether your conclusion holds.</p>
          <p>A shared link includes the question, selections and linked evidence. Notes stay in your browser. Download them to keep a copy, and save the figures you used because shared views can change when the dataset updates.</p>
          <a className="method-back" href="#method-top">Back to top ↑</a>
        </article>
      </div>
    </div>
  </section>;
}
