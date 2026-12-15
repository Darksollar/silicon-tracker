import { financingGraph, financingRecords } from '../data/financing-network';

const { edges } = financingGraph(financingRecords);

export default function FinancingLinks({ party }: { party: string }) {
  const records = edges.filter(edge => edge.from === party || edge.to === party)
    .flatMap(edge => edge.records.map(row => ({ row, edgeId: edge.id })));
  if (!records.length) return null;
  return <details className="finance-links">
    <summary>Company financing records ({records.length})</summary>
    <p>These records can overlap with the relationships below. They do not allocate funds to this location.</p>
    {records.map(({row, edgeId}) => <a key={row.id} href={'?view=circular-financing&edge=' + encodeURIComponent(edgeId) + '&record=' + encodeURIComponent(row.id)}>
      {row.from_entity} → {row.to_entity}<small>{row.relationship} · {row.status}</small>
    </a>)}
  </details>;
}
