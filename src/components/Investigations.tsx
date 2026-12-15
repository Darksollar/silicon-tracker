import { ShareContext } from './useFilter';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Compass, NotebookPen, ArrowUp, Link2, Download, Pencil, Factory, Wallet, MemoryStick } from 'lucide-react';
import type { MetricSeries } from '../data/research-schema';
import InquiryEvidence from './InquiryEvidence';
import './Investigations.css';

const topics = {
  delivery: {
    title: 'How much of an announced AI infrastructure investment has become operating capacity?',
    label: 'Investment to delivery', icon: Factory,
    scope: '3 US projects · Dated disclosures',
    summary: 'Follow the money from a public pledge to a working data center. Compare project milestones with state electricity prices, demand and grid plans.',
    prompts: [
      'Choose a project and a disclosure date. What did the money cover? Record the strongest evidence of operation available by then.',
      'Move back one disclosure or switch projects. Would construction power, a signed contract or a financing commitment change what you count as delivered?',
      'State what was operating, in the original units, and when. Which missing figures prevent you from linking dollars spent to capacity delivered?',
    ],
    links: [['Deployment timelines', '?view=buildout'], ['Explore financing', '?view=circular-financing']],
  },
  ram: {
    title: 'When did DDR5 prices pull away from DDR4?',
    label: 'Memory markets', icon: MemoryStick,
    scope: '23 months · US retail estimates',
    summary: 'Track the premium on a 32 GB desktop kit and see whether the pattern holds across different months.',
    prompts: [
      'Where does the gap first look substantial? Specify a threshold and record the months and prices you compared.',
      'Shift the start date. Does the pattern persist? Check the two speeds, estimation uncertainty and partial November before interpreting a small difference.',
      'When did the premium widen? Explain what the price series can establish and what evidence you would need to attribute the change to AI demand.',
    ],
    links: [['Retail price chart', '?view=memory'], ['Capacity disclosures', '?view=memory&panel=capacity']],
  },
  cash: {
    title: 'Which companies generated enough operating cash to cover capital spending?',
    label: 'Corporate investment', icon: Wallet,
    scope: '4 companies · Shared quarters',
    summary: 'Compare operating cash flow with cash purchases of property and equipment across four large technology firms.',
    prompts: [
      'Choose firms and a quarter. Record who had cash left after capital spending, the amounts and the source dates.',
      'Compare another quarter. Do seasonal swings change your answer? Check each filing for lease treatment and the scope of spending.',
      'Which firms consistently covered cash capex in your sample? Explain why company-wide cash flow alone cannot measure the return on AI investment.',
    ],
    links: [['Compare cash flows', '?view=buildout&measure=cash-flow-after-ppe'], ['Explore financing', '?view=circular-financing']],
  },
};
type Topic = keyof typeof topics;
type Draft = { question: string; notes: string[]; step: number };
const steps = ['Read the evidence', 'Challenge the result', 'Write your finding'];

function restore(key: string, question: string): Draft {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (typeof data?.question === 'string' && Array.isArray(data.notes) && data.notes.length === steps.length &&
      data.notes.every((n: unknown) => typeof n === 'string') && Number.isInteger(data.step) && steps[data.step]) return data;
  } catch { /* Allow research without browser storage. */ }
  return { question, notes: steps.map(() => ''), step: 0 };
}

interface Props {
  topic: Topic | null;
  series: MetricSeries[] | null;
  error: boolean;
  onChoose: (topic: Topic | null) => void;
  onTour: () => void;
}

function TopicArt({ topic }: { topic: Topic }) {
  return <svg className="topic-art" viewBox="0 0 320 108" aria-hidden="true" fill="none" stroke="currentColor" strokeLinejoin="round">
    <path opacity=".24" d="M0 32h54l24 24h164l24-24h54M0 44h47l24 24h178l24-24h47M24 88h66l36-36h68l36 36h66M0 18h86l24 24h100l24-24h86" />
    <g fill="currentColor" stroke="none">
      <circle cx="24" cy="88" r="2.5"/><circle cx="296" cy="88" r="2.5"/>
      <circle cx="86" cy="18" r="2.5"/><circle cx="234" cy="18" r="2.5"/>
    </g>
    {topic === 'delivery' && [38, 20, 2].map(y => <g key={y} transform={`translate(160 ${y})`}>
      <path fill="#112e40" d="M-49 23 0 3l49 20v16L0 60l-49-21Z"/>
      <path fill="currentColor" fillOpacity=".3" d="M-49 23 0 3l49 20L0 44Z"/>
      <path d="M0 44v16m-41-25 19 8m30 5 3-1m4-2 3-1m4-2 3-1" strokeWidth="2"/>
    </g>)}
    {topic === 'ram' && <g transform="translate(160 53)">
      {[1,-1].map(side => <g key={side} transform={`scale(${side} 1)`}>
        {Array.from({ length: 7 }, (_, i) => <path key={i} transform={`translate(${i * 8} ${i * 4})`} d="M-56-4l-16 8v6M-56 16l-16 8v6" />)}
      </g>)}
      <path fill="#152746" d="M-65 0 0-33 65 0v12L0 45l-65-33Z"/>
      <path fill="currentColor" fillOpacity=".24" d="M-65 0 0-33 65 0 0 33Z"/>
      <path fill="#152746" d="M-38-6 0-25 38-6v8L0 21-38 2Z"/>
      <path fill="currentColor" fillOpacity=".42" d="M-38-6 0-25 38-6 0 13Z"/>
    </g>}
    {topic === 'cash' && [8, 5, 3].map((count, stack) => <g key={count} transform={`translate(${195 - stack * 38} ${70 + stack * 8})`}>
      {Array.from({ length: count }, (_, i) => <g key={i} transform={`translate(0 ${-i * 7})`}>
        <path fill="#252341" d="M-24 0v8a24 9 0 0 0 48 0V0"/>
        <ellipse rx="24" ry="9" fill="#494573"/>
      </g>)}
    </g>)}
  </svg>;
}

export default function Investigations({ topic, series, error, onChoose, onTour }: Props) {
  if (!topic) return <section className="inquiries">
    <div className="inquiry-top"><span className="company-kicker">Guided research</span>
      <button className="button" onClick={onTour}><Compass size={16} /> Quick tour</button></div>
    <h1>Choose a question</h1>
    <p>Start with a comparison, test your interpretation and take your findings with you.</p>
    <div className="inquiry-options">
      {(Object.keys(topics) as Topic[]).map(id => {
        const { icon: Icon, title, summary, scope, label } = topics[id];
        const draft = restore('silicon.inquiry.' + id, title);
        const resume = draft.notes.some(Boolean) || draft.question !== title || draft.step > 0;
        return <button data-topic={id} key={id} onClick={() => onChoose(id)}>
          <TopicArt topic={id} />
          <span className="company-kicker"><Icon size={21} /> {label}</span>
          <strong>{draft.question.trim() || title}</strong>
          <span>{summary}</span>
          <small>{scope}</small>
          <b>{resume ? 'Resume' : 'Start investigation'} <ArrowRight size={17} /></b>
        </button>;
      })}
    </div>
  </section>;

  return <Workspace topic={topic} series={series} error={error} onChoose={onChoose} />;
}

function Workspace({ topic, series, error, onChoose }: Omit<Props, 'topic' | 'onTour'> & { topic: Topic }) {
  const item = topics[topic];
  const key = 'silicon.inquiry.' + topic;
  const [invalid, setInvalid] = useState(false);
  const [share] = useState(() => {
    const params = new URLSearchParams(location.search);
    return { incoming: params.has('shared') ? params : null, filters: new Map<string, string>(), invalid: () => setInvalid(true) };
  });
  const incoming = share.incoming;
  const [draft, setDraft] = useState<Draft>(() => incoming
    ? { question: incoming.get('title') || item.title, notes: steps.map(() => ''), step: 0 }
    : restore(key, item.title));
  const dialog = useRef<HTMLDialogElement>(null);
  const notebook = useRef<HTMLElement>(null);
  const evidence = useRef<HTMLDivElement>(null);
  function jump(section: HTMLElement | null) {
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ block: 'start' });
  }
  const [link, setLink] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  function comparisonLink() {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('view', 'investigate');
    url.searchParams.set('question', topic);
    url.searchParams.set('shared', '1');
    url.searchParams.set('title', draft.question.trim() || item.title);
    share.filters.forEach((value, name) => url.searchParams.set(name, value));
    return url.href;
  }
  const ready = topic !== 'cash' || (!!series && !error);
  const [editing, setEditing] = useState(false);
  const [temporary, setTemporary] = useState(!!incoming);
  const [status, setStatus] = useState(incoming ? 'Temporary notebook. Download before leaving this shared view.' : 'Notes stay in this browser.');
  const { question, notes, step } = draft;
  function update(patch: Partial<Draft>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (incoming) return;
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setTemporary(false);
      setStatus('Question and notes saved in this browser.');
    } catch {
      setTemporary(true);
      setStatus('Storage unavailable. Download notes before leaving.');
    }
  }
  function capture(text: string) {
    update({ notes: notes.map((note, i) => i === step ? [note, text].filter(Boolean).join('\n\n') : note) });
    document.getElementById('research-notes')?.focus();
  }
  function download() {
    const text = ['# ' + (question.trim() || item.title), item.scope,
      ...steps.map((label, i) => '## ' + label + '\n\n' + notes[i]),
      '## Research links', ready ? comparisonLink() : location.origin + location.pathname + '?view=investigate&question=' + topic, ...item.links.map(([name, url]) => name + ' · ' + new URL(url, location.href).href)].join('\n\n');
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
    anchor.download = 'silicon-tracker-' + topic + '.md';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
  }
  const exportNotes = <button className="button" onClick={download}><Download size={16} /> Download notes</button>;
  const lastStep = step === steps.length - 1;

  return <section className="inquiries">
    <div className="inquiry-top inquiry-actions">
      <button className="button" onClick={() => onChoose(null)}><ArrowLeft size={15} /> Questions</button>
      <button className="button inquiry-jump" onClick={() => jump(notebook.current)}><NotebookPen size={16} /> Notes · {step + 1}/{steps.length}</button>
      <button className="button share-trigger" disabled={!ready} onClick={() => {
        setLink(comparisonLink());
        setCopyStatus('');
        dialog.current?.showModal();
      }}><Link2 size={16} /> Share view</button>
      <button className="button" onClick={() => setEditing(!editing)}><Pencil size={15} /> {editing ? 'Done' : 'Edit question'}</button>
    </div>
    <dialog ref={dialog} className="share-dialog" aria-labelledby="share-heading">
      <h2 id="share-heading">Share this investigation</h2>
      <p>Anyone with the link can see your question, selections and linked evidence. Your notes stay private. Figures reflect the latest dataset for those dates.</p>
      <input aria-label="Comparison link" readOnly value={link} onFocus={e => e.target.select()} />
      <p role="status">{copyStatus}</p>
      <div className="inquiry-top">
        <button className="button" onClick={() => dialog.current?.close()}>Close</button>
        <button className="button" onClick={async () => {
          try { await navigator.clipboard.writeText(link); setCopyStatus('Link copied.'); }
          catch { dialog.current?.querySelector('input')?.select(); setCopyStatus('Copy the selected link manually.'); }
        }}><Link2 size={16} /> Copy link</button>
      </div>
    </dialog>
    {incoming && <p className="shared-notice">Shared investigation · Your saved notebook is separate. Changes here are temporary.</p>}
    {invalid && <p role="alert">Some shared selections are unavailable. Check the filters before using these results.</p>}
    {editing ? <>
      <textarea autoFocus aria-label="Research question" value={question} onChange={e => update({ question: e.target.value })} />
      <p>Revise your wording here. Use the evidence controls to change the comparison.</p>
    </> : <h1>{question.trim() || item.title}</h1>}
    <div className="inquiry-grid">
      <div ref={evidence} tabIndex={-1} role="region" aria-label="Evidence">{topic === 'cash' && error ? <p role="alert">Financial data unavailable. Reload to retry.</p> :
        <ShareContext.Provider value={share}><InquiryEvidence capture={capture} topic={topic} series={series} /></ShareContext.Provider>}</div>
      <aside ref={notebook} className="notebook" tabIndex={-1} aria-label="Research notes">
        <div className="note-heading">
          <span className="company-kicker">Research notes · {step + 1} of {steps.length}</span>
          <button className="button inquiry-jump" onClick={() => jump(evidence.current)}><ArrowUp size={15} /> Evidence</button>
        </div>
        <div className="note-progress">{steps.map((label, i) => <button key={label} aria-label={label} title={label}
          aria-current={step === i ? 'step' : undefined} onClick={() => update({ step: i })} />)}</div>
        <h2>{steps[step]}</h2>
        <p>{item.prompts[step]}</p>
        <textarea id="research-notes" aria-label={steps[step] + ' notes'} placeholder="Record figures, sources and caveats…" value={notes[step]}
          onChange={e => update({ notes: notes.map((note, i) => step === i ? e.target.value : note) })} />
        <small role="status">{status}</small>
        <div className="inquiry-top">
          {step > 0 && <button className="button" onClick={() => update({ step: step-1 })}>Back</button>}
          {!lastStep ? <button className="button" onClick={() => update({ step: step+1 })}>Next <ArrowRight size={15} /></button> :
            temporary ? exportNotes : <button className="button" onClick={() => onChoose(null)}>Finish</button>}
        </div>
        {!(temporary && lastStep) && exportNotes}
        {item.links.map(([name, url]) => <a key={url} href={url} target="_blank" rel="noreferrer">{name} <ArrowUpRight size={14} /></a>)}
      </aside>
    </div>
  </section>;
}
