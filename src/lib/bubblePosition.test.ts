import { describe, expect, it } from 'vitest';
import { computeBubblePosition } from './bubblePosition';

const noScroll = { x: 0, y: 0 };

describe('computeBubblePosition', () => {
  it('places the bubble 8px below the selection, aligned to its left edge', () => {
    expect(
      computeBubblePosition({ bottom: 100, left: 50 }, noScroll, 1000),
    ).toEqual({ top: 108, left: 50 });
  });

  it('clamps to the right edge of the viewport', () => {
    // 1000 - 320 - 8 = 672
    expect(
      computeBubblePosition({ bottom: 100, left: 900 }, noScroll, 1000),
    ).toEqual({ top: 108, left: 672 });
  });

  it('clamps to the left edge of the viewport', () => {
    expect(
      computeBubblePosition({ bottom: 100, left: 2 }, noScroll, 1000),
    ).toEqual({ top: 108, left: 8 });
  });

  it('converts viewport coordinates to page coordinates when scrolled', () => {
    expect(
      computeBubblePosition({ bottom: 100, left: 50 }, { x: 30, y: 400 }, 1000),
    ).toEqual({ top: 508, left: 80 });
  });

  it('never goes left of the margin when the viewport is narrower than the bubble', () => {
    expect(
      computeBubblePosition({ bottom: 0, left: 100 }, noScroll, 200),
    ).toEqual({ top: 8, left: 8 });
  });
});
