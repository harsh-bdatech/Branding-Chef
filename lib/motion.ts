"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (cb: () => void) => {
  const mq = matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Reduced-motion preference that is safe to branch render output on: it reports `false` while
 * hydrating (matching the server HTML), then the real value. Motion's own `useReducedMotion`
 * reads the real value on the first client render and causes hydration mismatches.
 */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => false);
}

/**
 * The site's one easing curve (DESIGN.md › Motion): a calm ease-out with no overshoot. Every
 * Motion transition uses it; GSAP uses its nearest named ease, "power3.out". No springs.
 */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** Hover, press and small UI changes. */
export const UI = { duration: 0.2, ease: EASE } as const;
