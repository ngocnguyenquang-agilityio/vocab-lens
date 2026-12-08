export type WordEntry = {
  word: string;
  partOfSpeech: string;
  definitions: string[];
};

export type LookupResult =
  | { status: 'found'; entries: WordEntry[] }
  | { status: 'not-found' }
  | { status: 'error' };

export interface DictionaryProvider {
  lookup(word: string): Promise<LookupResult>;
}
