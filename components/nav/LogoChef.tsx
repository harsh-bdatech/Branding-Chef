"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { REDUCED } from "@/lib/gsap";
import { CHEF_APRON, CHEF_BODY, CHEF_CLIP_H, CHEF_LOGO_ARMS, CHEF_STAGES, CHEF_VIEW } from "@/lib/chef-scenes";

const INK = "#0f1012";

/** Which section starts which stage (its top passing 60% down the screen). */
const STEPS: [string, number][] = [
  ["#proof", 1], // apron on
  ["#manifesto", 2], // chopping
  ["#work", 3], // cooking
  ["#who", 4], // our taste and experience
  ["#book", 5], // served
];

/** Where his eyes rest in each stage: on the viewer, then on his work, then back on the viewer. */
const LOOK = ["0px, 0px", "0px, 10px", "12px, 15px", "14px, 12px", "13px, -4px", "0px, 0px"];

/** Under 300 ms, ease-out: a quiet crossfade, never a jump. */
const FADE = "opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)";

/*
 * The logo's box, in the units of the original artwork (logo-full.png cropped at 150,140): the
 * mark (ring + chef) is 0–2041 across, the wordmark 2041–7422 across and 955–1975 down.
 */
const W = 7422, H = 2440, MARK_W = 2041;
const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/**
 * The header logo (Harsh, 2026-12-07): exactly the original logo on load; the chef cooks as you scroll.
 * - Load: the original artwork, ring and all, perfectly still. Nothing moves until you scroll.
 * - Three layers in one fixed box, so the header never reflows: the original ring + chef (image),
 *   the chef as SVG on top of it (his body is traced from that same artwork and sits exactly over
 *   it), and the wordmark, which never changes.
 * - Stages, forward only, as the sections arrive: apron on (clients) → chopping (the statement) →
 *   cooking (the work) → a pinch of taste and experience (who it's for, FAQ) → served (footer), back in
 *   the logo's pointing pose. At the first stage the ring and his original arms fade out while
 *   the apron and his working arms fade in; his face and jacket stay put. Scrolling up never undoes
 *   a stage; a reload starts from the original logo again.
 * - Smooth: React re-renders only when the stage changes (five times a visit at most); each change
 *   is a 280 ms crossfade of only what differs.
 * - Calm: his loops run only while you scroll, and settle 4 s after you stop (WCAG 2.2.2). Reduced
 *   motion: still poses.
 */
export function LogoChef({ className }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const reached = useRef(0);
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

    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.6;
      let now = 0;
      for (const [sel, s] of STEPS) {
        const sec = document.querySelector(sel);
        if (sec && sec.getBoundingClientRect().top < line) now = s;
      }
      const doc = document.documentElement;
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= doc.scrollHeight - 4) now = 5;
      if (now > reached.current) {
        reached.current = now;
        setStage(now);
      }
      wake();
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };

    // A reload partway down the page picks up where the reader is, without animating.
    const now = () => {
      frame = 0;
      const line = window.innerHeight * 0.6;
      let s = 0;
      for (const [sel, n] of STEPS) {
        const sec = document.querySelector(sel);
        if (sec && sec.getBoundingClientRect().top < line) s = n;
      }
      if (s > 0) {
        reached.current = s;
        setStage(s);
      }
    };
    now();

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
      {/* 1 · The original mark: the orange ring and the chef, exactly as in the logo. */}
      <Image
        src="/brand/mark-original.webp"
        alt=""
        width={147}
        height={176}
        priority
        sizes="40px"
        className="absolute left-0 top-0 h-full"
        style={{ width: pct(MARK_W, W), opacity: cooking ? 0 : 1, transition: FADE }}
      />

      {/* 2 · The chef as SVG, exactly over the image's chef. */}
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
            <rect x="0" y="0" width={MARK_W} height={CHEF_CLIP_H} />
          </clipPath>
        </defs>
        <g clipPath="url(#logo-chef-counter)">
          <path d={CHEF_BODY} fillRule="evenodd" style={{ fill: INK, stroke: "none" }} />
          <g style={{ opacity: cooking ? 1 : 0, transition: FADE }} dangerouslySetInnerHTML={{ __html: CHEF_APRON }} />
          <path d={CHEF_LOGO_ARMS} fillRule="evenodd" style={{ fill: INK, stroke: "none", opacity: stage === 0 || stage === 5 ? 1 : 0, transition: FADE }} />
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

      {/* 3 · The wordmark: never changes. */}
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
}
