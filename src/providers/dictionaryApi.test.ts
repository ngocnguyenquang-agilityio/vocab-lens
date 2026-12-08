import { afterEach, describe, expect, it, vi } from 'vitest';
import { dictionaryApiProvider } from './dictionaryApi';

const BASE_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

function stubFetch(response: Partial<Response> | Error) {
  const fetchMock =
    response instanceof Error
      ? vi.fn().mockRejectedValue(response)
      : vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function okJson(body: unknown): Partial<Response> {
  return { ok: true, status: 200, json: async () => body };
}

describe('dictionaryApiProvider.lookup', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('maps every meaning to a WordEntry', async () => {
    stubFetch(
      okJson([
        {
          word: 'run',
          meanings: [
            {
              partOfSpeech: 'verb',
              definitions: [
                { definition: 'To move fast' },
                { definition: 'To operate' },
              ],
            },
            {
              partOfSpeech: 'noun',
              definitions: [{ definition: 'A jog' }],
            },
          ],
        },
      ]),
    );

    expect(await dictionaryApiProvider.lookup('run')).toEqual({
      status: 'found',
      entries: [
        {
          word: 'run',
          partOfSpeech: 'verb',
          definitions: ['To move fast', 'To operate'],
        },
        { word: 'run', partOfSpeech: 'noun', definitions: ['A jog'] },
      ],
    });
  });

  it('merges repeated parts of speech and drops duplicate definitions', async () => {
    stubFetch(
      okJson([
        {
          word: 'stays',
          meanings: [
            {
              partOfSpeech: 'noun',
              definitions: [{ definition: 'A halt' }, { definition: 'A halt' }],
            },
            { partOfSpeech: 'verb', definitions: [{ definition: 'To prop' }] },
          ],
        },
        {
          word: 'stays',
          meanings: [
            {
              partOfSpeech: 'noun',
              definitions: [
                { definition: 'A halt' },
                { definition: 'A corset' },
              ],
            },
          ],
        },
      ]),
    );

    expect(await dictionaryApiProvider.lookup('stays')).toEqual({
      status: 'found',
      entries: [
        {
          word: 'stays',
          partOfSpeech: 'noun',
          definitions: ['A halt', 'A corset'],
        },
        { word: 'stays', partOfSpeech: 'verb', definitions: ['To prop'] },
      ],
    });
  });

  it('omits a part of speech that has no definitions', async () => {
    stubFetch(
      okJson([
        {
          word: 'run',
          meanings: [
            { partOfSpeech: 'adverb', definitions: [] },
            { partOfSpeech: 'noun', definitions: [{ definition: 'A jog' }] },
          ],
        },
      ]),
    );

    expect(await dictionaryApiProvider.lookup('run')).toEqual({
      status: 'found',
      entries: [{ word: 'run', partOfSpeech: 'noun', definitions: ['A jog'] }],
    });
  });

  it('returns not-found on 404', async () => {
    stubFetch({ ok: false, status: 404 });
    expect(await dictionaryApiProvider.lookup('zzzz')).toEqual({
      status: 'not-found',
    });
  });

  it('returns error on other non-OK statuses', async () => {
    stubFetch({ ok: false, status: 500 });
    expect(await dictionaryApiProvider.lookup('run')).toEqual({
      status: 'error',
    });
  });

  it('returns error when fetch rejects', async () => {
    stubFetch(new Error('network down'));
    expect(await dictionaryApiProvider.lookup('run')).toEqual({
      status: 'error',
    });
  });

  it('returns error when a 200 body is malformed', async () => {
    stubFetch(okJson({ title: 'unexpected' }));
    expect(await dictionaryApiProvider.lookup('run')).toEqual({
      status: 'error',
    });
  });

  it('returns error when a 200 body yields no entries', async () => {
    stubFetch(okJson([]));
    expect(await dictionaryApiProvider.lookup('run')).toEqual({
      status: 'error',
    });
  });

  it('URL-encodes the word', async () => {
    const fetchMock = stubFetch({ ok: false, status: 404 });
    await dictionaryApiProvider.lookup('a b/c?d');
    expect(fetchMock).toHaveBeenCalledWith(`${BASE_URL}a%20b%2Fc%3Fd`);
  });

  it('calls fetch with only the URL and no options', async () => {
    const fetchMock = stubFetch({ ok: false, status: 404 });
    await dictionaryApiProvider.lookup('run');
    expect(fetchMock).toHaveBeenCalledWith(`${BASE_URL}run`);
    expect(fetchMock.mock.calls[0]).toHaveLength(1);
  });
});
