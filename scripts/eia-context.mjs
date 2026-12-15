import { readFileSync, writeFileSync } from 'node:fs';

const params = new URLSearchParams({ frequency: 'monthly', 'data[0]': 'price', 'data[1]': 'sales',
  start: '2024-01', end: '2026-09', length: '1000' });
const states = ['TX', 'WI', 'LA'];
for (const state of states) params.append('facets[stateid][]', state);
const url = 'https://api.eia.gov/v2/electricity/retail-sales/data/?' + params;
// The release date belongs to this specific Electric Power Monthly vintage.
const sourceDate = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(sourceDate)) throw Error('Supply the verified EIA release date YYYY-MM-DD and optionally a saved API response path.');
const raw = process.argv[3] ? JSON.parse(readFileSync(process.argv[3], 'utf8')) :
  await fetch(url + '&api_key=' + encodeURIComponent(process.env.EIA_API_KEY || 'DEMO_KEY')).then(r => r.json());
const rows = raw.response.data;
const data = {};
for (const state of states) {
  data[state] = {};
  for (const sector of ['ALL','RES','COM','IND']) {
    const series = rows.filter(r => r.stateid === state && r.sectorid === sector)
      .sort((a,b) => a.period.localeCompare(b.period));
    if (series.length !== 33) throw Error('Incomplete series ' + state + sector);
    data[state][sector] = series.map((r,i) => {
      if (r.period !== new Date(Date.UTC(2024,i,1)).toISOString().slice(0,7) ||
        r['price-units'] !== 'cents per kilowatt-hour' || r['sales-units'] !== 'million kilowatt hours' ||
        ![r.sales,r.price].every(v => Number.isFinite(+v) && +v > 0)) throw Error('Invalid EIA row ' + r.period);
      return { month: r.period, price: +r.price, sales: +r.sales };
    });
  }
}
writeFileSync('src/data/electricity.json', JSON.stringify({ sourceDate,
  sourceUrl: 'https://www.eia.gov/electricity/data/state/', query: url, data }, null, 2) + '\n');
