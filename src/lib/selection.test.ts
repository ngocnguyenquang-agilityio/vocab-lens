import { describe, expect, it } from 'vitest';
import { extractLookupWord } from './selection';

describe('extractLookupWord', () => {
  it('returns a plain word unchanged', () => {
    expect(extractLookupWord('Hello')).toBe('Hello');
  });

  it('trims surrounding whitespace and newlines', () => {
    expect(extractLookupWord('  \n word \t\n')).toBe('word');
  });

  it('accepts hyphenated and apostrophe words', () => {
    expect(extractLookupWord('well-known')).toBe('well-known');
    expect(extractLookupWord("don't")).toBe("don't");
  });

  it('normalizes a curly apostrophe to a straight one', () => {
    expect(extractLookupWord('don’t')).toBe("don't");
  });

  it('rejects multiple words', () => {
    expect(extractLookupWord('two words')).toBeNull();
  });

  it('rejects text containing digits or starting with a digit', () => {
    expect(extractLookupWord('abc123')).toBeNull();
    expect(extractLookupWord('1abc')).toBeNull();
  });

  it('rejects empty and whitespace-only text', () => {
    expect(extractLookupWord('')).toBeNull();
    expect(extractLookupWord(' \n\t ')).toBeNull();
  });

  it('accepts 40 characters and rejects 41', () => {
    expect(extractLookupWord('a'.repeat(40))).toBe('a'.repeat(40));
    expect(extractLookupWord('a'.repeat(41))).toBeNull();
  });

  it('rejects non-ASCII letters', () => {
    expect(extractLookupWord('café')).toBeNull();
  });
});
