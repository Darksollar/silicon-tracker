import './EvidencePanel.css';

interface Evidence {
  period: string;
  scope: string;
  category: string;
  sourceDate?: string | null;
  sourceUrl: string;
  publisher?: string;
  formula?: string;
  unit?: string;
  inputs?: { label: string; value?: number; sourceDate?: string; sourceUrl: string }[];
}

export default function EvidencePanel({ period, scope, category, sourceDate, sourceUrl, publisher, formula, unit, inputs }: Evidence) {
  return <section className="claim-proof" aria-label="Evidence">
    <div><b>Evidence · {category}</b>
      <a href={sourceUrl} target="_blank" rel="noreferrer">{publisher || 'Original source'} ↗</a>
    </div>
    <div><span>Period · {period || 'Unspecified'}</span><span>Published · {sourceDate || 'Date unavailable'}</span></div>
    <span>Scope · {scope}</span>
    {formula && <span>Calculation · {formula}</span>}
    {!!inputs?.length && <div className="claim-operands">
      {inputs.map((input, i) => <a key={i} href={input.sourceUrl} target="_blank" rel="noreferrer">
        {input.label}{input.value !== undefined && <strong> · {input.value} {unit}</strong>}
        {input.sourceDate && ' · ' + input.sourceDate} ↗
      </a>)}
    </div>}
  </section>;
}
