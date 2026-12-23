/** Finds feed posts currently on screen. LinkedIn renames its classes often, so geometry is the fallback. */
export function getVisiblePosts(): HTMLElement[] {
  const onScreen = (el: HTMLElement): boolean => {
    const r = el.getBoundingClientRect();
    return r.width > 280 && r.width < 900 && r.height > 120 && r.bottom > 90 && r.top < innerHeight - 40;
  };
  const outermost = (els: HTMLElement[]): HTMLElement[] => els.filter((el) => !els.some((o) => o !== el && o.contains(el)));
  const named = document.querySelectorAll<HTMLElement>(
    '[data-id^="urn:li:activity"], [data-urn^="urn:li:activity"], .feed-shared-update-v2, main [role="listitem"], main article'
  );
  const found = outermost([...named].filter(onScreen));
  if (found.length) return found;

  const x = innerWidth / 2;
  const guesses = new Set<HTMLElement>();
  for (const y of [0.3, 0.55, 0.8]) {
    let best: HTMLElement | undefined;
    let el = document.elementFromPoint(x, innerHeight * y) as HTMLElement | null;
    for (; el && el !== document.body && el.tagName !== "MAIN"; el = el.parentElement) {
      if (onScreen(el) && el.getBoundingClientRect().height < innerHeight * 1.6) best = el;
    }
    if (best) guesses.add(best);
  }
  return outermost([...guesses]);
}
