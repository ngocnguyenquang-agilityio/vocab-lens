import { createRoot, type Root } from 'react-dom/client';
import { Bubble } from '../../components/Bubble';
import { toBubbleState, type BubbleState } from '../../components/bubbleState';
import { computeBubblePosition } from '../../lib/bubblePosition';
import {
  chooseSelectionSource,
  readControlSelection,
} from '../../lib/controlSelection';
import type { LookupRequest } from '../../lib/messages';
import { extractLookupWord } from '../../lib/selection';
import type { LookupResult } from '../../providers/types';

// window.getSelection() reports an empty string for text inside <input> and
// <textarea>, so those are read from the focused control. Where the text comes
// from is decided by chooseSelectionSource, which keeps a password field from
// ever falling back to the page selection.
function readSelection(): { text: string; rect: DOMRect } | null {
  const active = document.activeElement;
  const control =
    active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement
      ? readControlSelection(active)
      : null;
  const source = chooseSelectionSource(control);
  if (source.from === 'nowhere') return null;
  if (source.from === 'control' && active) {
    return { text: source.text, rect: active.getBoundingClientRect() };
  }
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  return {
    text: selection.toString(),
    rect: selection.getRangeAt(0).getBoundingClientRect(),
  };
}

export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',
  async main(ctx) {
    const ui = await createShadowRootUi<Root>(ctx, {
      name: 'vocab-lens-bubble',
      position: 'inline',
      // The bubble is positioned in page coordinates, so the host must sit
      // directly under <html> instead of inside a possibly positioned <body>.
      append: (_anchor, host) => document.documentElement.append(host),
      onMount: (container) => {
        const wrapper = document.createElement('div');
        container.append(wrapper);
        return createRoot(wrapper);
      },
      onRemove: (root) => root?.unmount(),
    });
    // Zero-size absolute host at the page origin: the bubble's top/left are
    // then page coordinates.
    Object.assign(ui.shadowHost.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '0',
      height: '0',
    });
    ui.mount();

    let latestRequest = 0;
    let currentWord: string | null = null;

    const render = (state: BubbleState | null, top = 0, left = 0) => {
      ui.mounted?.render(
        state && <Bubble state={state} position={{ top, left }} />,
      );
    };

    const close = () => {
      latestRequest++;
      currentWord = null;
      render(null);
    };

    const isInsideBubble = (event: Event) =>
      event.composedPath().includes(ui.shadowHost);

    const onSelectionEnd = (event: Event) => {
      if (isInsideBubble(event)) return;
      const selected = readSelection();
      const word = selected && extractLookupWord(selected.text);
      if (!selected || !word) {
        close();
        return;
      }
      // mouseup and dblclick both fire for a double click; one lookup is enough.
      if (word === currentWord) return;
      currentWord = word;

      const { top, left } = computeBubblePosition(
        selected.rect,
        { x: window.scrollX, y: window.scrollY },
        document.documentElement.clientWidth,
      );
      const show = (state: BubbleState) => render(state, top, left);
      const request = ++latestRequest;
      show({ status: 'loading', word });

      const message: LookupRequest = { type: 'lookup', word };
      browser.runtime
        .sendMessage(message)
        .then((result: LookupResult) => toBubbleState(word, result))
        .catch((): BubbleState => ({ status: 'error', word }))
        .then((state) => {
          if (request === latestRequest) show(state);
        });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    const onMouseDown = (event: MouseEvent) => {
      if (!isInsideBubble(event)) close();
    };

    const listeners: [string, EventListener][] = [
      ['mouseup', onSelectionEnd],
      ['dblclick', onSelectionEnd],
      ['keydown', onKeyDown as EventListener],
      ['mousedown', onMouseDown as EventListener],
    ];
    for (const [type, listener] of listeners) {
      document.addEventListener(type, listener);
    }
    ctx.onInvalidated(() => {
      for (const [type, listener] of listeners) {
        document.removeEventListener(type, listener);
      }
    });
  },
});
