import { describe, expect, it } from 'vitest';
import {
  chooseSelectionSource,
  readControlSelection,
  type TextControl,
} from './controlSelection';

function control(overrides: Partial<TextControl> = {}): TextControl {
  return {
    type: 'text',
    autocomplete: '',
    value: 'an ephemeral thing',
    selectionStart: 3,
    selectionEnd: 12,
    ...overrides,
  };
}

describe('readControlSelection', () => {
  it('returns the selected part of the value', () => {
    expect(readControlSelection(control())).toEqual({
      kind: 'text',
      text: 'ephemeral',
    });
  });

  it('reports no selection for a collapsed caret', () => {
    expect(
      readControlSelection(control({ selectionStart: 4, selectionEnd: 4 })),
    ).toEqual({ kind: 'none' });
  });

  it('reports no selection for input types that expose no range, such as email', () => {
    expect(
      readControlSelection(
        control({ type: 'email', selectionStart: null, selectionEnd: null }),
      ),
    ).toEqual({ kind: 'none' });
  });

  it('blocks a password field', () => {
    expect(readControlSelection(control({ type: 'password' }))).toEqual({
      kind: 'blocked',
    });
  });

  it('blocks a password field even with a collapsed caret or no range', () => {
    expect(
      readControlSelection(
        control({ type: 'password', selectionStart: 2, selectionEnd: 2 }),
      ),
    ).toEqual({ kind: 'blocked' });
    expect(
      readControlSelection(
        control({
          type: 'password',
          selectionStart: null,
          selectionEnd: null,
        }),
      ),
    ).toEqual({ kind: 'blocked' });
  });

  it('blocks a field that declares a password through autocomplete', () => {
    expect(
      readControlSelection(control({ autocomplete: 'current-password' })),
    ).toEqual({ kind: 'blocked' });
    expect(
      readControlSelection(control({ autocomplete: 'new-password' })),
    ).toEqual({ kind: 'blocked' });
  });
});

describe('chooseSelectionSource', () => {
  it('reads from the control when it holds selected text', () => {
    expect(chooseSelectionSource({ kind: 'text', text: 'word' })).toEqual({
      from: 'control',
      text: 'word',
    });
  });

  it('never falls back to the page selection for a blocked control', () => {
    expect(chooseSelectionSource({ kind: 'blocked' })).toEqual({
      from: 'nowhere',
    });
  });

  it('falls back to the page when the control holds no selected text', () => {
    expect(chooseSelectionSource({ kind: 'none' })).toEqual({ from: 'page' });
  });

  it('reads the page when no text control has focus', () => {
    expect(chooseSelectionSource(null)).toEqual({ from: 'page' });
  });

  it('blocks a focused password field end to end', () => {
    const password: TextControl = {
      type: 'password',
      autocomplete: '',
      value: 'hunter2',
      selectionStart: 0,
      selectionEnd: 7,
    };
    expect(chooseSelectionSource(readControlSelection(password))).toEqual({
      from: 'nowhere',
    });
  });
});
