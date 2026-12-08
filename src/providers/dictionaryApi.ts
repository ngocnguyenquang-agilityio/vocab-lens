import type { DictionaryProvider, LookupResult, WordEntry } from './types';

const BASE_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toEntries(body: unknown): WordEntry[] {
  if (!Array.isArray(body)) return [];
  const entries: WordEntry[] = [];
  for (const item of body) {
    if (!isRecord(item) || typeof item.word !== 'string') continue;
    if (!Array.isArray(item.meanings)) continue;
    for (const meaning of item.meanings) {
      if (!isRecord(meaning) || typeof meaning.partOfSpeech !== 'string') {
        continue;
      }
      if (!Array.isArray(meaning.definitions)) continue;
      const definitions: string[] = [];
      for (const def of meaning.definitions) {
        if (isRecord(def) && typeof def.definition === 'string') {
          definitions.push(def.definition);
        }
      }
      entries.push({
        word: item.word,
        partOfSpeech: meaning.partOfSpeech,
        definitions,
      });
    }
  }
  return entries;
}

export const dictionaryApiProvider: DictionaryProvider = {
  async lookup(word: string): Promise<LookupResult> {
    try {
      const response = await fetch(`${BASE_URL}${encodeURIComponent(word)}`);
      if (response.status === 404) return { status: 'not-found' };
      if (!response.ok) return { status: 'error' };
      const entries = toEntries(await response.json());
      if (entries.length === 0) return { status: 'error' };
      return { status: 'found', entries };
    } catch {
      return { status: 'error' };
    }
  },
};
