/** Fired on window when the loader has served the page (ENGINEERING.md › events). */
export const INTRO_EVENT = "bc:intro";

/** Runs `cb` once the page is served: now if no loader is showing, else when the loader finishes. */
export function onIntro(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  if (!document.documentElement.classList.contains("loading")) {
    cb();
    return () => {};
  }
  window.addEventListener(INTRO_EVENT, cb, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, cb);
}
