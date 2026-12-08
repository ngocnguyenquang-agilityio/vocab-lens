import type { LookupResult, WordEntry } from '../providers/types';

export type BubbleState =
  | { status: 'loading'; word: string }
  | { status: 'found'; entries: WordEntry[] }
  | { status: 'not-found'; word: string }
  | { status: 'error'; word: string };

export function toBubbleState(word: string, result: LookupResult): BubbleState {
  if (result.status === 'found') return result;
  return { status: result.status, word };
}
