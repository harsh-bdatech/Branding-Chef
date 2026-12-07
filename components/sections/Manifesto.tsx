"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { manifesto, manifestoLabel } from "@/content/copy";

type Word = { text: string; tag?: string };

const words: Word[] = manifesto.flatMap((c): Word[] =>
  "key" in c ? [{ text: c.key, tag: c.tag }] : c.text.split(" ").filter(Boolean).map((text) => ({ text })),
);
const fullText = words.map((w) => w.text).join(" ");

/** Pill tilts, in order (gentler than two26's -4° / 5°, so the label stays easy to read). */
const TILT = [-3, 3.5, -3];

/** Pin length by screen width, as on two26.studio. */
const pinDistance = () => (window.innerWidth < 480 ? 1150 : window.innerWidth < 992 ? 1550 : 2200);

/**
 * The statement, pinned (Harsh, 2026-12-05). The mechanics follow two26.studio's about section,
 * inspected live:
 * - The section pins for 2200px of scroll (1550px under 992px wide, 1150px under 480px). Scrub
 *   is 0.8 (0.6 under 992px).
 * - Every letter starts at rgba(253,106,2,0.45). A wave runs through the paragraph across 85% of the
 *   timeline. Each letter goes #fd6a02, scales to 1.12, tilts by a random ±4° and thickens (a 0.6px
 *   text-shadow on four sides) over 3.5 units, power1.out. It then settles back to scale 1, 0°, black
 *   over 3.5 units, power1.inOut.
 * - The pills: #fd6a02 with ink text, 16px/500, padding 10.4px 24px, fully round, tilted. Each
 *   pops in over its word (from opacity 0, scale 0.6, y 24) with back.out(2) once the wave reaches it.
 * - Type: 80px on an 84px line, -1px tracking, centred, max 1040px wide. A small uppercase label
 *   (18px/500) sits 32px above it, all on #F8EEE8.
 * Fonts: two26 uses MD Nichrome Dark and Neue Montreal, which are licensed. The stand-ins are
 * Bricolage Grotesque (heavy, slightly condensed) and Figtree 500.
 * Without JS or with reduced motion: no pin, black text, pills in place (the markup is the final state).
 */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const chars = q("[data-char]");
        const pills = q("[data-pill]");
        const bar = q("[data-progress]");
        const total = chars.length;
        const SPAN = 85;

        gsap.set(chars, { color: "rgba(253, 106, 2, 0.45)", scale: 1, rotation: 0, textShadow: "0px 0px 0px rgba(253,106,2,0)", transformOrigin: "center center", force3D: false });
        gsap.set(bar, { scaleX: 0, transformOrigin: "0% 50%" });
        gsap.set(pills, { opacity: 0, scale: 0.6, y: 24, transformOrigin: "center center" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${pinDistance()}`,
            pin: true,
            pinType: "transform",
            scrub: window.innerWidth < 992 ? 0.6 : 0.8,
            invalidateOnRefresh: true,
            fastScrollEnd: true,
          },
        });

        // Letters stay 2D (force3D off): the colour change repaints them anyway, so one painted paragraph
        // is cheaper than hundreds of GPU layers being created and dropped as the wave passes.
        chars.forEach((c, i) => {
          const at = (i / total) * SPAN;
          tl.to(
            c,
            {
              color: "#fd6a02",
              scale: 1.12,
              rotation: () => gsap.utils.random(-4, 4),
              textShadow: "0.6px 0.6px 0 #fd6a02, -0.6px -0.6px 0 #fd6a02, 0.6px -0.6px 0 #fd6a02, -0.6px 0.6px 0 #fd6a02",
              duration: 3.5,
              ease: "power1.out",
              force3D: false,
            },
            at,
          );
          tl.to(c, { color: "#0f1012", scale: 1, rotation: 0, textShadow: "0px 0px 0px rgba(0,0,0,0)", duration: 3.5, ease: "power1.inOut", force3D: false }, at + 3.5);
        });

        // The hairline under the label fills with the sequence, so a pinned page never feels stuck.
        tl.to(bar, { scaleX: 1, duration: SPAN + 7, ease: "none" }, 0);

        // Each pill pops in as the wave passes its word.
        pills.forEach((p) => {
          const own = p.closest("[data-word]")?.querySelectorAll<HTMLElement>("[data-char]");
          const idx = own?.length ? chars.indexOf(own[own.length - 1]) : 0;
          tl.to(p, { opacity: 1, scale: 1, y: 0, duration: 6, ease: "back.out(2)" }, (idx / total) * SPAN + 3.5);
        });
      });
    },
    { scope: root },
  );

  let pillCount = 0;

  return (
    <section ref={root} id="manifesto" aria-labelledby="manifesto-label" className="flex h-svh flex-col items-center justify-center overflow-x-clip bg-paper px-5 pt-[var(--header-h)] md:px-10">
      <div className="flex flex-col items-center gap-3">
        <p id="manifesto-label" className="flex items-center gap-2 font-sans text-[15px] font-medium uppercase leading-none tracking-[0.06em] text-ink">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          {manifestoLabel}
        </p>
        <span aria-hidden="true" className="relative h-px w-20 overflow-hidden bg-black/10">
          <span data-progress className="absolute inset-0 bg-accent" />
        </span>
      </div>
      <p className="mt-[clamp(24px,4svh,48px)] max-w-[1200px] text-center font-statement text-manifesto font-[750] max-md:text-[clamp(26px,min(8.4vw,4.6svh),36px)] text-pretty text-ink [font-stretch:85%]">
        <span className="sr-only">{fullText}</span>
        <span aria-hidden="true">
          {words.map((w, wi) => {
            const tilt = w.tag ? TILT[pillCount++ % TILT.length] : 0;
            return (
              <span key={wi}>
                <span data-word className={`inline-block whitespace-nowrap ${w.tag ? "relative" : ""}`}>
                  {[...w.text].map((ch, ci) => (
                    <span key={ci} data-char className="inline-block">
                      {ch}
                    </span>
                  ))}
                  {w.tag && (
                    // Outer: sits in the lane between this line and the one above, a little right of the
                    // word's centre like a chat reply (never animated). Inner: GSAP's.
                    // Sized from the statement (0.19em, 12-15px) so it never outgrows the words.
                    <span className="pointer-events-none absolute left-[62%] top-[0.06em] z-10 -translate-x-1/2 -translate-y-1/2">
                      <span
                        data-pill
                        className="block whitespace-nowrap rounded-[100px] bg-accent px-[1em] py-[0.5em] font-sans text-[clamp(11px,0.2em,15px)] font-medium leading-none tracking-normal text-ink shadow-[0_6px_16px_-8px_rgb(253_106_2/0.55)]"
                        style={{ transform: `rotate(${tilt}deg)` }}
                      >
                        {w.tag}
                      </span>
                    </span>
                  )}
                </span>
                {wi < words.length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      </p>
    </section>
  );
}
