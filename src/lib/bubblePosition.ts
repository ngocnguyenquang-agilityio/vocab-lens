const GAP = 8;

export function computeBubblePosition(
  rect: { bottom: number; left: number },
  scroll: { x: number; y: number },
  viewportWidth: number,
  bubbleWidth = 320,
): { top: number; left: number } {
  const minLeft = scroll.x + GAP;
  const maxLeft = scroll.x + viewportWidth - bubbleWidth - GAP;
  // The min wins when the viewport is narrower than the bubble.
  const left = Math.max(minLeft, Math.min(rect.left + scroll.x, maxLeft));
  return { top: rect.bottom + scroll.y + GAP, left };
}
