export type LookupRequest = { type: 'lookup'; word: string };

export function isLookupRequest(value: unknown): value is LookupRequest {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return candidate.type === 'lookup' && typeof candidate.word === 'string';
}
