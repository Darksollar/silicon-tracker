export interface FinancingSelection {
  caseId: string;
  organization: string;
  relationship: string;
  record: string;
  kind: string;
}

export function readFinancingSelection(params: URLSearchParams): FinancingSelection {
  return {
    caseId: params.get('case') ?? '',
    organization: params.get('org') ?? '',
    relationship: params.get('edge') ?? '',
    record: params.get('record') ?? '',
    kind: params.get('kind') ?? '',
  };
}

export const defaultFinancingSelection = readFinancingSelection(new URLSearchParams());

export function writeFinancingSelection(params: URLSearchParams, selection: FinancingSelection) {
  for (const [key, value] of [
    ['case', selection.caseId], ['org', selection.organization], ['edge', selection.relationship],
    ['record', selection.record], ['kind', selection.kind],
  ]) {
    if (value) params.set(key, value);
  }
}
