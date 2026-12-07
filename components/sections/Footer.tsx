"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/motion";
import { close } from "@/content/copy";
import { BOOKING_HREF, NAV } from "@/lib/site";
import { getLenis } from "@/lib/lenis";
import { PressLink } from "@/components/ui/Press";

/**
 * Autonomous orbs (DESIGN.md › Footer, Harsh 2026-11-30): size (px), resting place (% of the
 * footer), drift path (px offsets visited in turn) and loop length. Paths mirror back and forth
 * so the motion never jumps.
 */
const ORBS = [
  { size: 420, left: 58, top: -8, path: [0, -120, 60, -40], drift: [0, 70, 140, 40], dur: 22, tone: "a" },
  { size: 320, left: 76, top: 22, path: [0, 90, -60, 30], drift: [0, -80, 40, -30], dur: 18, tone: "b" },
  { size: 260, left: 44, top: 40, path: [0, 140, 60, -50], drift: [0, -40, 60, 20], dur: 26, tone: "a" },
  { size: 220, left: 86, top: 58, path: [0, -70, -150, -40], drift: [0, -60, 30, -20], dur: 16, tone: "c" },
  { size: 300, left: 8, top: 62, path: [0, 110, 40, 160], drift: [0, -90, -30, -60], dur: 24, tone: "b" },
  { size: 180, left: 66, top: 70, path: [0, -100, 40, -60], drift: [0, 50, -40, 30], dur: 14, tone: "c" },
] as const;

const TONE = {
  a: "bg-[radial-gradient(circle_at_35%_35%,#ffb36b,#fd6a02_55%,#c44f00)]",
  b: "bg-[radial-gradient(circle_at_40%_30%,#ff9a3d,#e85d00_60%,#8f3a00)]",
  c: "bg-[radial-gradient(circle_at_30%_30%,#ffd2a8,#fd8a2e_60%,#d65a00)]",
} as const;

/** The cursor blob trails the pointer: critically damped (no overshoot), so it glides, never wobbles. */
const FOLLOW = { stiffness: 150, damping: 20, mass: 0.6 } as const;

/**
 * Beat 8, the close: one sentence, one line of reassurance, one button, over a dark field of
 * large orange orbs that drift on their own and melt into each other where they overlap (SVG
 * blur + alpha ramp). On a fine pointer one more orb follows the cursor through the field and
 * melts into the rest. The orbs only move while the footer is near the screen; with reduced
 * motion they hold still and the cursor blob is off. Text never sits inside the filtered layer.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [near, setNear] = useState(false);
  const [pointer, setPointer] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, FOLLOW);
  const sy = useSpring(y, FOLLOW);
  const moving = near && !reduce;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    x.jump(el.clientWidth * 0.62);
    y.jump(120);
    setPointer(!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, [reduce, x, y]);

  /*
   * Fixed at the bottom (Harsh, 2026-12-07: "keep the footer fixed at bottom"): the footer is sticky
   * to the foot of the screen underneath <main>, so it never moves; the page simply lifts off it.
   * Its spacing and headline are sized by the screen's height (svh) so it fits on laptops and
   * phones. Only if a screen is too short for it even then does it scroll in normally, so its top
   * is never hidden.
   */
  const [fits, setFits] = useState(true);
  useEffect(() => {
    const size = () => ref.current && setFits(ref.current.offsetHeight <= window.innerHeight);
    size();
    window.addEventListener("resize", size);
    document.fonts?.ready.then(size);
    return () => window.removeEventListener("resize", size);
  }, []);

  // The orbs only move once the page's end is within 200px of the screen's foot.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        // An element, not "#main": a selector here would be looked up inside the footer only.
        const main = document.getElementById("main");
        if (main) ScrollTrigger.create({ trigger: main, start: "bottom bottom+=200", end: "max", onToggle: (self) => setNear(self.isActive) });
      });
    },
    { scope: ref },
  );

  const onMove = (e: React.PointerEvent) => {
    if (!pointer || !inner.current) return;
    const r = inner.current.getBoundingClientRect();
    x.set(e.clientX - r.left - 80);
    y.set(e.clientY - r.top - 80);
  };

  const toTop = () => {
    const l = getLenis();
    if (l) l.scrollTo(0, { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    // Tucked 28/48px under the page's rounded bottom, so its corners show the dark footer beneath.
    <footer
      ref={ref}
      id="book"
      onPointerMove={onMove}
      className={`${fits ? "sticky bottom-0" : "relative"} z-0 -mt-[28px] overflow-hidden bg-night text-surface md:-mt-[48px]`}
    >
      <div
        ref={inner}
        className="relative isolate px-5 pb-[clamp(16px,3svh,40px)] pt-[calc(clamp(24px,6svh,96px)+28px)] md:px-10 md:pb-[clamp(20px,4svh,40px)] md:pt-[calc(clamp(40px,13svh,160px)+48px)]"
      >
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <filter id="goo" colorInterpolationFilters="sRGB">
            {/* Heavy blur + a gentle alpha ramp: blobs merge where they overlap, edges stay hazy. */}
            <feGaussianBlur in="SourceGraphic" stdDeviation="64" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1.7 -0.3" />
          </filter>
        </svg>

        {/* The orb field, on its own layer so the filter never touches the text. */}
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-70 [filter:url(#goo)] md:opacity-85" aria-hidden="true">
          {ORBS.map((o, i) => (
            <motion.div
              key={i}
              className={`absolute rounded-full ${TONE[o.tone]}`}
              style={{ width: o.size, height: o.size, left: `${o.left}%`, top: `${o.top}%`, marginLeft: -o.size / 2 }}
              animate={moving ? { x: [...o.path], y: [...o.drift], scale: [1, 1.08, 0.94, 1] } : undefined}
              transition={{ duration: o.dur, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
            />
          ))}
          {pointer && <motion.div data-cursor-orb className={`absolute left-0 top-0 size-40 rounded-full ${TONE.a}`} style={{ x: sx, y: sy }} />}
        </div>
        {/* A soft dark wash keeps the copy column readable whatever drifts behind it. */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(11_11_13/0.82)_0%,rgb(11_11_13/0.55)_45%,transparent_75%)]"
          aria-hidden="true"
        />
        {/* The footer bar (links, legal line) always sits on near-black. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-56 bg-[linear-gradient(0deg,var(--night)_45%,transparent)]" aria-hidden="true" />

        <div className="mx-auto max-w-[1360px]">
          <div>
            <h2 className="display max-w-[14ch] text-[length:min(var(--text-close),9.5svh)] leading-[0.95] tracking-[-0.035em]">{close.title}</h2>
            <p className="mt-[clamp(14px,3.5svh,32px)] max-w-[44ch] text-lede text-night-muted">{close.body}</p>
            {/* VERIFY: booking link (lib/site.ts › BOOKING_URL). Until it exists this button stays on the page. */}
            <PressLink href={BOOKING_HREF} className="mt-[clamp(14px,3svh,40px)] inline-flex min-h-14 items-center rounded-full bg-accent px-7 text-[17px] font-semibold text-ink no-underline md:mt-[clamp(18px,4.5svh,40px)]">
              {close.cta} →
            </PressLink>
          </div>

          <div className="mt-[clamp(16px,4svh,80px)] flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 pt-[clamp(12px,2.5svh,24px)] text-[14px] md:mt-[clamp(32px,10svh,112px)]">
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {NAV.map((n) => (
                  <li key={n.id}>
                    <a href={`#${n.id}`} className="inline-flex min-h-11 items-center text-surface">
                      {n.label}
                    </a>
                  </li>
                ))}
                <li>
                  <button type="button" onClick={toTop} className="inline-flex min-h-11 items-center gap-1.5 text-surface underline underline-offset-[0.22em]">
                    {close.backToTop} ↑
                  </button>
                </li>
              </ul>
            </nav>
            <p className="max-w-[60ch] text-[13px] text-night-muted">{close.legal}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
