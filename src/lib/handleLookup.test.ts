import { describe, expect, it, vi } from 'vitest';
import type { DictionaryProvider, LookupResult } from '../providers/types';
import { handleLookupRequest } from './handleLookup';

function fakeProvider(result: LookupResult) {
  const lookup = vi.fn<DictionaryProvider['lookup']>(async () => result);
  return { provider: { lookup } satisfies DictionaryProvider, lookup };
}

describe('handleLookupRequest', () => {
  it('returns null and skips the provider for non-lookup messages', async () => {
    const { provider, lookup } = fakeProvider({ status: 'not-found' });

    expect(await handleLookupRequest({ type: 'other' }, provider)).toBeNull();
    expect(await handleLookupRequest('lookup', provider)).toBeNull();
    expect(await handleLookupRequest(undefined, provider)).toBeNull();
    expect(lookup).not.toHaveBeenCalled();
  });

  it.each(['two words', 'abc123', ''])(
    'returns an error without calling the provider for %j',
    async (word) => {
      const { provider, lookup } = fakeProvider({ status: 'not-found' });

      const result = await handleLookupRequest(
        { type: 'lookup', word },
        provider,
      );

      expect(result).toEqual({ status: 'error' });
      expect(lookup).not.toHaveBeenCalled();
    },
  );

  it('passes the provider result through for a valid word', async () => {
    const expected: LookupResult = {
      status: 'found',
      entries: [{ word: 'hello', partOfSpeech: 'noun', definitions: ['hi'] }],
    };
    const { provider, lookup } = fakeProvider(expected);

    const result = await handleLookupRequest(
      { type: 'lookup', word: '  hello ' },
      provider,
    );

    expect(result).toEqual(expected);
    expect(lookup).toHaveBeenCalledExactlyOnceWith('hello');
  });
});
