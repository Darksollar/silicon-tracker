import { ArrowLeft, ArrowRight, Compass, Globe2, ChartNoAxesCombined, Network, BookOpen, Telescope } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import './Tour.css';

const steps = [
  { icon: Compass, title: 'Welcome to Silicon Tracker', text: 'Where does AI infrastructure take shape, and who pays for it? Follow chips from factories to data centers, then check the spending and results against original disclosures.' },
  { icon: Globe2, title: 'Locate the supply chain', text: 'Choose a chain in Atlas to follow suppliers across the globe. Open Assets to find a facility by name and check whether its marker identifies a site or just a city.', target: 'atlas' },
  { icon: ChartNoAxesCombined, title: 'Read the trends', text: 'In Companies, pick a quarter to see the filing behind a figure. In Memory, compare retail price trends and check when manufacturers reported new milestones.', target: 'research' },
  { icon: Network, title: 'Follow the money', text: 'Buildout compares cash spending with business results over matching dates. Financing shows who invests in whom and who buys services. Two arrows alone cannot prove the same money came back.', target: 'buildout' },
  { icon: BookOpen, title: 'Check what actually opened', text: 'Pipeline tracks projects from announcement through operation. Check Method for the difference between reported results, calculations, guidance, announcements and estimates.', target: 'pipeline' },
  { icon: Telescope, title: 'Ask your own question', text: 'Choose a guided investigation, adjust the question and compare the evidence. Use Investigate whenever you want to return.', target: 'investigate' },
];

export default function Tour({ onClose, onExplore }: { onClose: () => void; onExplore: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const { title, text, icon: Icon, target } = steps[index];
  const last = index === steps.length - 1;

  useLayoutEffect(() => {
    const element = dialog.current!;
    const scroll = window.scrollY;
    window.scrollTo({ top: 0, behavior: 'instant' });
    element.showModal();
    return () => {
      element.close();
      window.scrollTo({ top: scroll, behavior: 'instant' });
    };
  }, []);

  useLayoutEffect(() => {
    const element = dialog.current!;
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.main-nav a')];
    const first = links.findIndex(link => (new URL(link.href).searchParams.get('view') ?? 'atlas') === target);
    const anchors = target === 'investigate' ? [...document.querySelectorAll('[data-explore]')]
      : first >= 0 ? links.slice(first, first + 2) : [];
    function position() {
      const rects = anchors.map(item => item.getBoundingClientRect()).filter(rect => rect.width);
      element.classList.toggle('has-target', !!rects.length);
      if (!rects.length) return;
      const left = Math.min(...rects.map(rect => rect.left));
      const right = Math.max(...rects.map(rect => rect.right));
      const top = Math.min(...rects.map(rect => rect.top));
      const bottom = Math.max(...rects.map(rect => rect.bottom));
      element.style.setProperty('--spot-left', left + 'px');
      element.style.setProperty('--spot-top', top + 'px');
      element.style.setProperty('--spot-width', right - left + 'px');
      element.style.setProperty('--spot-bottom', bottom + 'px');
    }
    position();
    const observer = new ResizeObserver(position);
    anchors.forEach(anchor => observer.observe(anchor));
    window.addEventListener('resize', position);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
    };
  }, [target]);

  return <dialog className="tour" ref={dialog} aria-labelledby="tour-title" aria-describedby="tour-text"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onKeyDown={event => {
      event.stopPropagation();
      if (event.key === 'ArrowLeft' && index > 0) setIndex(index - 1);
      if (event.key === 'ArrowRight' && !last) setIndex(index + 1);
    }}>
    <div className="tour-spot" aria-hidden="true" />
    <div className="tour-card">
      <div className="tour-meta">
        <Icon size={22} aria-hidden="true" />
        Quick tour · {index + 1} / {steps.length}
        <button onClick={onClose}>{last ? 'Done' : 'Skip tour'}</button>
      </div>
      <div aria-live="polite" aria-atomic="true" className="tour-copy">
        <h2 id="tour-title">{title}</h2>
        <p id="tour-text">{text}</p>
      </div>
      <div className="tour-actions">
        {index > 0 && <button className="icon-button" aria-label="Back" onClick={() => setIndex(index - 1)}><ArrowLeft size={18} /></button>}
        <div aria-hidden="true">{steps.map((step, i) => <i key={step.title} data-active={index === i} />)}</div>
        <button autoFocus className="button" onClick={() => last ? onExplore() : setIndex(index + 1)}>
          {last ? 'Investigate' : index ? 'Next' : 'Start tour'} <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  </dialog>;
}
