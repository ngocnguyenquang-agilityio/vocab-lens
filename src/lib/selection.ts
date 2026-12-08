const MAX_WORD_LENGTH = 40;
const WORD_PATTERN = /^[A-Za-z][A-Za-z'-]*$/;

export function extractLookupWord(selectionText: string): string | null {
  // Web pages typeset apostrophes as U+2019; the dictionary only knows U+0027.
  const word = selectionText.trim().replaceAll('’', "'");
  if (word.length > MAX_WORD_LENGTH) return null;
  return WORD_PATTERN.test(word) ? word : null;
}
