/** Finds text the user could lose if the tab closed. Errs on the side of finding something. */
const NOT_TEXT = new Set(["button", "submit", "reset", "checkbox", "radio", "hidden", "image", "range", "color"]);
const FIELDS = 'textarea, input, [contenteditable]:not([contenteditable="false"]), [role="textbox"]';

type DomApi = { dom?: { openOrClosedShadowRoot?: (el: HTMLElement) => ShadowRoot | null } };

function shadowOf(el: Element): ShadowRoot | null {
  if (el.shadowRoot) return el.shadowRoot;
  try { return (globalThis as { chrome?: DomApi }).chrome?.dom?.openOrClosedShadowRoot?.(el as HTMLElement) ?? null; } catch { return null; }
}

function isSearch(el: Element): boolean {
  if (el.getAttribute("type") === "search" || el.closest('[role="search"]')) return true;
  const hint = ["placeholder", "aria-label", "name"].map((a) => el.getAttribute(a) ?? "").join(" ");
  return el.tagName === "INPUT" && /\bsearch\b/i.test(hint);
}

/** The element itself if it takes text the user cares about. */
function asField(el: Element | null): Element | null {
  if (!el || isSearch(el)) return null;
  if (el.tagName === "TEXTAREA") return el;
  if (el.tagName === "INPUT") return NOT_TEXT.has((el as HTMLInputElement).type) ? null : el;
  return (el as HTMLElement).isContentEditable || el.getAttribute("role") === "textbox" ? el : null;
}

function hasText(el: Element): boolean {
  if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") return (el as HTMLInputElement).value.trim() !== "";
  return (el.textContent ?? "").replace(/[\s\u200b\ufeff]/g, "") !== "" || el.querySelector("img, video") !== null;
}

function search(root: Document | ShadowRoot, ignore: Element): Element | null {
  const focused = asField(root.activeElement);
  if (focused) return focused;
  for (const el of root.querySelectorAll(FIELDS)) if (asField(el) && hasText(el)) return el;
  for (const el of root.querySelectorAll("*")) {
    if (el === ignore) continue;
    const shadow = shadowOf(el);
    let inner: Element | null = shadow ? search(shadow, ignore) : null;
    if (!inner && el.tagName === "IFRAME") {
      try { const doc = (el as HTMLIFrameElement).contentDocument; inner = doc ? search(doc, ignore) : null; } catch { /* cross-origin */ }
    }
    if (inner) return inner;
  }
  return null;
}

export const findDraft = (host: Element): Element | null => search(document, host);

/** Is the user typing right now, anywhere (search box included)? */
export function isTyping(): boolean {
  let el: Element | null = document.activeElement;
  for (let next = el && shadowOf(el)?.activeElement; next; next = shadowOf(next)?.activeElement) el = next;
  return !!el && (/^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(el.tagName) || (el as HTMLElement).isContentEditable);
}
