"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, REDUCED } from "@/lib/gsap";
import { CHEF_APRON, CHEF_BIB, CHEF_BODY, CHEF_CLIP_H, CHEF_LOGO_ARMS, CHEF_RING, CHEF_STAGES, CHEF_VIEW } from "@/lib/chef-scenes";

const INK = "#0f1012";
const ORANGE = "#fd6a02";

/** Which section starts which stage (its top passing 60% down the screen). */
const STEPS: [string, number][] = [
  ["#proof", 1], // apron on: the ring becomes the apron
  ["#manifesto", 2], // chopping
  ["#work", 3], // cooking
  ["#who", 4], // our taste and experience
  ["#book", 5], // served
];

/** Where his eyes rest in each stage: on the viewer, then on his work, then back on the viewer. */
const LOOK = ["0px, 0px", "0px, 10px", "12px, 15px", "14px, 12px", "13px, -4px", "0px, 0px"];

/** Under 300 ms, ease-out: a quiet crossfade, never a jump. */
const FADE = "opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)";

/* The logo's box, in the artwork's units: the mark is 0–2041 across, the wordmark 2041–7422 across, 955–1975 down. */
const W = 7422, H = 2440, MARK_W = 2041;
const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/**
 * The header logo (Harsh, 2026-12-07): exactly the original logo on load; the chef cooks as you scroll.
 * - All vector: the ring, the chef's body and his arms are traced from the logo artwork, so the
 *   load state is the logo itself, perfectly still. The wordmark beside it never changes.
 * - The first stage is a morph (GSAP MorphSVG): the orange ring flows into his orange apron while
 *   his arms change to tying it, and the bust settles onto the counter line.
 * - Then, forward only, as the sections arrive: chopping (the statement) → cooking (the work) →
 *   a pinch of taste and experience (who it's for, FAQ) → served (footer), back in the logo's
 *   pointing pose. Each change is a 280 ms crossfade of only what differs. Scrolling up never
 *   undoes a stage; a reload starts from the original logo.
 * - Calm: his loops run only while you scroll and settle 4 s after you stop (WCAG 2.2.2).
 *   Reduced motion: still poses, and the morph is instant.
 * - One fixed box (the old logo's size), so the header never reflows.
 */
export const LogoChef = memo(function LogoChef({ className }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const ring = useRef<SVGPathElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const reached = useRef(0);
  const morphed = useRef(false);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    el.pauseAnimations(); // the original logo is still
    const still = window.matchMedia(REDUCED).matches;
    let idle = 0;
    let frame = 0;

    const wake = () => {
      if (still || reached.current === 0) return;
      el.unpauseAnimations();
      window.clearTimeout(idle);
      idle = window.setTimeout(() => el.pauseAnimations(), 4000);
    };

    const measure = () => {
      const line = window.innerHeight * 0.6;
      let now = 0;
      for (const [sel, s] of STEPS) {
        // The footer sits under the page the whole time, so "reaching" it means the page's end
        // has risen past the line.
        const top = sel === "#book" ? document.getElementById("main")?.getBoundingClientRect().bottom : document.querySelector(sel)?.getBoundingClientRect().top;
        if (top !== undefined && top < line) now = s;
      }
      const doc = document.documentElement;
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= doc.scrollHeight - 4) now = 5;
      return now;
    };

    const advance = (now: number, animate: boolean) => {
      if (now <= reached.current) return;
      reached.current = now;
      if (!morphed.current && ring.current && clip.current) {
        morphed.current = true;
        // The ring becomes the apron; the bust settles onto the counter line.
        const quick = !animate || still;
        gsap.to(ring.current, { morphSVG: CHEF_BIB, duration: quick ? 0 : 0.8, ease: "power3.inOut" });
        gsap.to(ring.current, { strokeOpacity: 1, duration: quick ? 0 : 0.25, delay: quick ? 0 : 0.6, ease: "power2.out" });
        gsap.to(clip.current, { attr: { height: CHEF_CLIP_H }, duration: quick ? 0 : 0.6, ease: "power2.inOut" });
      }
      setStage(now);
    };

    const check = () => {
      frame = 0;
      advance(measure(), true);
      wake();
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };

    // A reload partway down the page picks up where the reader is, without animating.
    advance(measure(), false);

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const cooking = stage >= 1;

  return (
    <span data-header-logo className={`relative block ${className ?? ""}`} style={{ aspectRatio: `${W} / ${H}` }}>
      <svg
        ref={svg}
        viewBox={CHEF_VIEW}
        aria-hidden="true"
        focusable="false"
        className="absolute left-0 top-0 h-full"
        style={{ width: pct(MARK_W, W), overflow: "visible", fill: "none", stroke: INK, strokeWidth: 28, strokeLinecap: "round", strokeLinejoin: "round" }}
      >
        <defs>
          <clipPath id="logo-chef-counter">
            <rect ref={clip} x="0" y="0" width={MARK_W} height={H} />
          </clipPath>
        </defs>
        <g clipPath="url(#logo-chef-counter)">
          <path d={CHEF_BODY} fillRule="evenodd" style={{ fill: INK, stroke: "none" }} />
          <path d={CHEF_LOGO_ARMS} fillRule="evenodd" style={{ fill: INK, stroke: "none", opacity: stage === 0 || stage === 5 ? 1 : 0, transition: FADE }} />
          {/* The ring, over the body as in the logo; at the first stage it morphs into the apron's bib (and gains the bib's outline). */}
          <path ref={ring} d={CHEF_RING} style={{ fill: ORANGE, strokeOpacity: 0 }} />
          <g style={{ opacity: cooking ? 1 : 0, transition: FADE, transitionDelay: cooking ? "420ms" : "0ms" }} dangerouslySetInnerHTML={{ __html: CHEF_APRON }} />
          <g style={{ transform: `translate(${LOOK[stage]})`, transition: "transform 420ms cubic-bezier(0.16, 1, 0.3, 1)" }}>
            <ellipse cx="1203" cy="964" rx="30" ry="58" style={{ fill: INK, stroke: "none" }}>
              <animate attributeName="ry" values="58;58;5;58" keyTimes="0;0.9;0.95;1" dur="4.4s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="993" cy="988" rx="27" ry="54" style={{ fill: INK, stroke: "none" }}>
              <animate attributeName="ry" values="54;54;5;54" keyTimes="0;0.9;0.95;1" dur="4.4s" repeatCount="indefinite" />
            </ellipse>
          </g>
          {CHEF_STAGES.map((markup, i) =>
            i === 0 ? null : <g key={i} style={{ opacity: i === stage ? 1 : 0, transition: FADE }} dangerouslySetInnerHTML={{ __html: markup }} />,
          )}
        </g>
      </svg>

      {/* The wordmark: never changes. */}
      <Image
        src="/brand/wordmark.webp"
        alt=""
        width={506}
        height={96}
        priority
        sizes="110px"
        className="absolute"
        style={{ left: pct(MARK_W, W), top: pct(955, H), width: pct(5381, W), height: pct(1020, H) }}
      />
    </span>
  );
});
