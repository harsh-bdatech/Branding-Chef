"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis";
import { INTRO_EVENT } from "@/lib/intro";

/**
 * One animation loop: Lenis is driven by gsap.ticker and feeds ScrollTrigger.
 * Lenis smooths every input, wheel and touch alike (syncTouch on, Harsh 2026-12-03: "use Lenis for
 * scrolling in the whole website"); reduced motion skips it, since smoothing is motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true });
    ScrollTrigger.clearScrollMemory("manual");
    if (!location.hash) window.scrollTo(0, 0);

    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    if (!reduce) {
      // Tuned 2026-12-07 ("use the best smoothing with the best parameters"):
      // - Wheel: lerp 0.08 (frame-rate independent). A mouse wheel moves in notches of about 100px;
      //   at 0.08 each notch's glide is still running when the next arrives, so they join into one
      //   continuous movement instead of pulsing. Every scrubbed scene reads this same smoothed
      //   position in the same frame, so they stay in sync.
      // - Touch: the page follows the finger 1:1 while dragging, then glides with Lenis's own
      //   inertia (its defaults: lerp 0.075, exponent 1.7) so pins and scrubs stay in sync on phones.
      lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        lerp: 0.08,
        wheelMultiplier: 1,
        syncTouch: true,
        syncTouchLerp: 0.075,
        touchInertiaExponent: 1.7,
        touchMultiplier: 1,
        stopInertiaOnNavigate: true,
      });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      // Hold still under the loader; start once the page is served.
      if (document.documentElement.classList.contains("loading")) {
        lenis.stop();
        window.addEventListener(INTRO_EVENT, () => lenis?.start(), { once: true });
      }
    }

    const go = (target: number | HTMLElement) => {
      // A link in the phone menu is clicked while the menu still holds the scroll: release it first.
      if (lenis?.isStopped && !document.documentElement.classList.contains("loading")) lenis.start();
      if (lenis) lenis.scrollTo(target, { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else if (typeof target === "number") window.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" });
      else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!;
      if (id === "#top" || id === "#") {
        e.preventDefault();
        go(0);
        history.replaceState(null, "", location.pathname);
        return;
      }
      const target = document.querySelector<HTMLElement>(id);
      if (!target) return;
      e.preventDefault();
      // The footer (#book) is revealed from under the page: its place is the very end of the page.
      go(id === "#book" ? document.documentElement.scrollHeight : target);
      history.replaceState(null, "", id);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
