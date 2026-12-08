export type TextControl = {
  type?: string;
  autocomplete: string;
  value: string;
  selectionStart: number | null;
  selectionEnd: number | null;
};

// 'blocked' must stop the lookup. It must never fall back to the page
// selection, so a typed secret cannot leak through another path.
// 'none' means the control holds no selected text, so the page selection may
// still apply.
export type ControlSelection =
  { kind: 'blocked' } | { kind: 'none' } | { kind: 'text'; text: string };

// A password field that a "show password" toggle flips to type="text" cannot
// be detected by type, so fields declaring a password through autocomplete are
// skipped too.
function isPasswordField({ type, autocomplete }: TextControl): boolean {
  return type === 'password' || /\bpassword\b/i.test(autocomplete);
}

export type SelectionSource =
  { from: 'control'; text: string } | { from: 'page' } | { from: 'nowhere' };

// The one place that decides where the looked-up text comes from. Pass null
// when no text control has focus. 'blocked' maps to 'nowhere', never to 'page'.
export function chooseSelectionSource(
  control: ControlSelection | null,
): SelectionSource {
  if (control === null) return { from: 'page' };
  switch (control.kind) {
    case 'blocked':
      return { from: 'nowhere' };
    case 'text':
      return { from: 'control', text: control.text };
    case 'none':
      return { from: 'page' };
  }
}

export function readControlSelection(control: TextControl): ControlSelection {
  if (isPasswordField(control)) return { kind: 'blocked' };
  const { selectionStart, selectionEnd } = control;
  // Input types such as email, number and checkbox expose no selection range.
  if (selectionStart === null || selectionEnd === null) return { kind: 'none' };
  const text = control.value.slice(selectionStart, selectionEnd);
  return text === '' ? { kind: 'none' } : { kind: 'text', text };
}
