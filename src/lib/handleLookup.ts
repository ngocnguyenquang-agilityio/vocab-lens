import type { DictionaryProvider, LookupResult } from '../providers/types';
import { isLookupRequest } from './messages';
import { extractLookupWord } from './selection';

// Returns null for messages that are not lookup requests so the listener can
// ignore them. Words are re-validated here so the background never sends
// arbitrary strings to a provider.
export async function handleLookupRequest(
  message: unknown,
  provider: DictionaryProvider,
): Promise<LookupResult | null> {
  if (!isLookupRequest(message)) return null;
  const word = extractLookupWord(message.word);
  if (word === null) return { status: 'error' };
  return provider.lookup(word);
}
