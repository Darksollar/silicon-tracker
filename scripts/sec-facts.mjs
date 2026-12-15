export const issuers = {
  alphabet: ['Alphabet', '0001652044'],
  amazon: ['Amazon', '0001018724'],
  meta: ['Meta', '0001326801'],
  microsoft: ['Microsoft', '0000789019'],
};
export const measures = {
  'cash-capex': ['PaymentsToAcquirePropertyPlantAndEquipment', 'Cash purchases of property and equipment, positive outlay excluding noncash additions.'],
  'operating-cash-flow': ['NetCashProvidedByUsedInOperatingActivities', 'Net cash from operating activities.'],
};

export const amazonPurchases = ['PaymentsToAcquireProductiveAssets', 'Cash purchases of productive assets across Amazon, including infrastructure outside AWS.'];

function iso(year, month, day) {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

function readFact(facts, filing, start) {
  const matches = facts.filter(f => f.accn === filing.accession && f.form === filing.form &&
    f.filed === filing.date && f.start === start && f.end === filing.end);
  const values = new Set(matches.map(f => f.val));
  if (!values.size) throw Error('Missing USD fact for ' + start + ' through ' + filing.end);
  if (values.size !== 1 || !Number.isSafeInteger(matches[0].val)) throw Error('Conflicting or invalid USD facts for ' + filing.end);
  return { label: start + ' through ' + filing.end, value: matches[0].val / 1e9,
    sourceDate: filing.date, sourceUrl: filing.url };
}

export function propose(companyId, submissions, companyfacts, baselineRows) {
  const [name, cik] = issuers[companyId];
  for (const data of [submissions, companyfacts]) {
    if (data.cik != null && Number(data.cik) !== Number(cik)) throw Error('Wrong issuer for ' + name);
  }
  const recent = submissions.filings.recent;
  const filings = recent.form.flatMap((form, i) => {
    if (!/^10-[QK](\/A)?$/.test(form)) return [];
    const accession = recent.accessionNumber[i];
    const document = recent.primaryDocument[i];
    if (!/^\d{10}-\d{2}-\d{6}$/.test(accession) || !/^[\w.-]+\.html?$/i.test(document)) throw Error('Invalid filing metadata for ' + name);
    return [{ accession, form, date: recent.filingDate[i], end: recent.reportDate[i],
      url: 'https://www.sec.gov/Archives/edgar/data/' + Number(cik) + '/' + accession.replaceAll('-', '') + '/' + document }];
  }).sort((a,b) => b.date.localeCompare(a.date) || b.accession.localeCompare(a.accession));

  return filings.filter(f => f.end >= '2024-01-01').flatMap(f => Object.entries(measures).map(([metric, measure]) => {
    const [tag, definition] = companyId === 'amazon' && metric === 'cash-capex' ? amazonPurchases : measure;
    const entry = { companyId, accession: f.accession, form: f.form, filed: f.date, periodEnd: f.end, url: f.url, metric, tag };
    try {
      const year = Number(f.end.slice(0, 4));
      const month = Number(f.end.slice(5, 7));
      const start = iso(year, month - 3, 1);
      const ms = companyId === 'microsoft';
      const quarter = ms ? (month / 3 + 1) % 4 + 1 : month / 3;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date) || month % 3 || iso(year, month, 0) !== f.end || f.date < f.end ||
        f.form.startsWith('10-K') !== (quarter === 4)) throw Error('Unexpected fiscal period or form');
      if (filings.find(other => other.end === f.end) !== f) throw Error('Superseded by later filing');
      const old = baselineRows.find(r => r.companyId === companyId && r.metric === metric &&
        r.periodStart === start && r.periodEnd === f.end && !r.comparison);
      entry.previous = old?.value;
      const facts = companyfacts.facts['us-gaap']?.[tag]?.units?.USD ?? [];
      const fiscalStart = iso(year, month - 3 * quarter, 1);
      const current = readFact(facts, f, fiscalStart);
      const inputs = [current];
      if (quarter > 1) {
        const prior = filings.find(p => p.end === iso(year, month - 3, 0) && p.form.startsWith('10-Q') && p.date <= f.date);
        if (!prior) throw Error('Missing previous quarterly filing');
        inputs.push(readFact(facts, prior, fiscalStart));
      }
      const value = Number((current.value - (inputs[1]?.value ?? 0)).toFixed(9));
      const row = {
        id: old?.id ?? [companyId, metric, f.end].join('-'), companyId, metric,
        periodLabel: ms ? 'FY' + (year + Number(month > 6)) + ' Q' + quarter : 'Q' + quarter + ' ' + year,
        periodStart: start, periodEnd: f.end, value, sourceDate: f.date, sourceUrl: f.url,
        scope: 'Consolidated ' + name, definition, locator: 'us-gaap:' + tag,
        evidenceType: quarter === 1 ? 'reported' : 'derived',
        ...(quarter > 1 && { inputs, formula: current.value + ' − ' + inputs[1].value + ' = ' + value + ' US$ bn' }),
      };
      const status = !old ? 'new' : old.value === value ? 'unchanged' : 'changed';
      if (status === 'changed' && old.sourceDate > f.date) throw Error('Existing source is newer than this filing');
      if (metric === 'cash-capex' && value < 0) throw Error('Check negative cash purchases');
      return { ...entry, status, row };
    } catch (error) {
      return { ...entry, status: 'blocked', reason: error.message };
    }
  }));
}
