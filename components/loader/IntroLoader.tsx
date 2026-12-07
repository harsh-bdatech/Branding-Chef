"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { INTRO_EVENT } from "@/lib/intro";
import { intro } from "@/content/copy";
import { KadhaiArt } from "@/components/loader/KadhaiArt";

/** When the page opens (s). */
const SERVE_AT = 2.2;

/**
 * The intro (Harsh, 2026-12-03: sleek, clean, smooth; no Skip): a kadhai drawn in one fine ink
 * line (components/loader/KadhaiArt.tsx) with steam rising from it, and one line of text.
 * - The belly, rim and handles draw themselves (1.1 s, eased in and out), the curry settles in,
 *   the pan breathes gently, and thin wisps of steam keep drawing themselves upward and fading.
 * - "Cooking your brand." rises in under it; a hairline fills.
 * - At 2.2 s the page opens from the bottom up: the loader's lower edge rises like a curtain (0.9 s).
 * Every load. Esc opens the page at once. Never with reduced motion or without JS (CSS gate
 * `html.js.loading`). Pure SVG and GSAP: on screen from the first frame.
 */
export function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || !html.classList.contains("loading")) {
      setDone(true);
      return;
    }
    const q = gsap.utils.selector(el);
    const loops: gsap.core.Animation[] = [];
    let served = false;
    // Every tween names its start and its end (fromTo, never from): React runs this effect twice in
    // development, and a from() on the second run would read the first run's start as its end, so the
    // pan and the curry stayed invisible. The context puts every inline style back on cleanup.
    const ctx = gsap.context(() => {}, el);

    const serve = () => {
      if (served) return;
      served = true;
      // If the page was already released (the 7 s safety net, e.g. the tab was in the background
      // and animation frames were paused), just go: never bring the loader back over the page.
      if (!html.classList.contains("loading")) {
        setDone(true);
        return;
      }
      el.classList.add("lifting");
      html.classList.remove("loading");
      window.dispatchEvent(new Event(INTRO_EVENT));
      gsap.to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "power3.inOut", onComplete: () => setDone(true) });
    };

    const film = gsap.timeline();
    ctx.add(() => {
      film
        .set(q("[data-art]"), { opacity: 1 }, 0)
        .fromTo(q("[data-draw]"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, ease: "power2.inOut", stagger: 0.08 }, 0)
        .fromTo(
          q("[data-curry]"),
          { scale: 0.55, opacity: 0, transformOrigin: "50% 50%" },
          { scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" },
          0.65,
        )
        .fromTo(q("[data-line]"), { yPercent: 110, opacity: 1 }, { yPercent: 0, duration: 0.8, ease: "power3.out" }, 0.45)
        .fromTo(q("[data-bar]"), { scaleX: 0 }, { scaleX: 1, duration: SERVE_AT - 0.2, ease: "power1.inOut" }, 0)
        .call(serve, [], SERVE_AT);

      // The pan breathes once it's drawn; the steam keeps rising.
      loops.push(gsap.to(q("[data-float]"), { y: -3, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.1 }));
      q("[data-steam]").forEach((s, i) => {
        const wisp = gsap.timeline({ repeat: -1, delay: 0.85 + i * 0.45, repeatDelay: 0.2 });
        wisp
          .fromTo(s, { drawSVG: "0% 0%", y: 0, opacity: 1 }, { drawSVG: "0% 100%", y: -6, duration: 1.4, ease: "sine.inOut" })
          .to(s, { drawSVG: "100% 100%", y: -14, opacity: 0.3, duration: 1.1, ease: "sine.in" });
        loops.push(wisp);
      });
    });

    // The safety net in the head script releases the page after 7 s whatever happens.
    const onRelease = () => !served && serve();
    window.addEventListener(INTRO_EVENT, onRelease);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && serve();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(INTRO_EVENT, onRelease);
      film.kill();
      loops.forEach((l) => l.kill());
      if (!served) ctx.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={root}
      className="loader fixed inset-0 z-[60] flex-col items-center justify-center bg-surface"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      role="dialog"
      aria-label="BrandingChef intro"
    >
      {/* Held hidden until the animation takes it, so the finished drawing never flashes first. */}
      <div data-art style={{ opacity: 0 }}>
        <KadhaiArt className="h-auto w-[min(300px,62vw)]" />
      </div>

      <div className="mt-8 flex flex-col items-center">
        <div className="overflow-clip pb-[0.15em]">
          <p data-line className="display text-[clamp(19px,1.9vw,26px)] leading-[1.15] tracking-[-0.02em] text-ink" style={{ opacity: 0 }}>
            {intro.line}
          </p>
        </div>
        <span className="relative mt-5 h-px w-24 overflow-hidden bg-line" aria-hidden="true">
          <span data-bar className="absolute inset-0 origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
        </span>
      </div>
    </div>
  );
}
