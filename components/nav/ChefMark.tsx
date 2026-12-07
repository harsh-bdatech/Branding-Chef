"use client";

import { useEffect, useRef, useState } from "react";
import { REDUCED } from "@/lib/gsap";
import { CHEF_APRON, CHEF_BODY, CHEF_LOGO_ARMS, CHEF_STAGES, CHEF_VIEW } from "@/lib/chef-scenes";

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

/**
 * The header logo's chef (Harsh, 2026-12-07): he cooks as you read the page.
 * - Stages, forward only: the logo pose → apron on (clients) → chopping (the statement) → cooking
 *   (the work) → a pinch of taste and experience (who it's for, FAQ) → served (the footer), back in
 *   the logo's pointing pose, pointing at the dish. Scrolling back up never undoes a stage; it resets
 *   on reload.
 * - Smooth on scroll: React only re-renders when the stage changes (at most five times a visit);
 *   the change is a 280 ms crossfade of the parts that differ. The traced body, the apron and the
 *   eyes are shared layers, so they never flicker.
 * - Calm: his loops (chopping, stirring, blinking) run while you scroll and settle to a still pose
 *   4 s after you stop, so nothing keeps moving beside the text you're reading (WCAG 2.2.2).
 *   Reduced motion: always still.
 * Decorative (aria-hidden): the link around it carries the name.
 */
export function ChefMark({ className }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const reached = useRef(0);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const still = window.matchMedia(REDUCED).matches;
    let idle = 0;
    let frame = 0;

    const rest = () => el.pauseAnimations();
    const wake = () => {
      if (still) return;
      el.unpauseAnimations();
      window.clearTimeout(idle);
      idle = window.setTimeout(rest, 4000);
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
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) now = 5;
      if (now > reached.current) {
        reached.current = now;
        setStage(now);
      }
    };

    const onScroll = () => {
      wake();
      if (!frame) frame = window.requestAnimationFrame(check);
    };

    check();
    if (still) rest();
    else wake();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const showLogoArms = stage === 0 || stage === 5;

  return (
    <svg
      ref={svg}
      viewBox={CHEF_VIEW}
      width={50}
      height={48}
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ fill: "none", stroke: INK, strokeWidth: 28, strokeLinecap: "round", strokeLinejoin: "round", overflow: "hidden" }}
    >
      <path d={CHEF_BODY} fillRule="evenodd" style={{ fill: INK, strokeWidth: 10 }} />
      <g style={{ opacity: stage >= 1 ? 1 : 0, transition: FADE }} dangerouslySetInnerHTML={{ __html: CHEF_APRON }} />
      <path d={CHEF_LOGO_ARMS} fillRule="evenodd" style={{ fill: INK, strokeWidth: 10, opacity: showLogoArms ? 1 : 0, transition: FADE }} />
      <g style={{ transform: `translate(${LOOK[stage]})`, transition: "transform 420ms cubic-bezier(0.16, 1, 0.3, 1)" }}>
        <ellipse cx="1203" cy="964" rx="30" ry="58" style={{ fill: INK, stroke: "none" }}>
          <animate attributeName="ry" values="58;58;5;58" keyTimes="0;0.9;0.95;1" dur="4.4s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="993" cy="988" rx="27" ry="54" style={{ fill: INK, stroke: "none" }}>
          <animate attributeName="ry" values="54;54;5;54" keyTimes="0;0.9;0.95;1" dur="4.4s" repeatCount="indefinite" />
        </ellipse>
      </g>
      {CHEF_STAGES.map((markup, i) => (
        <g key={i} style={{ opacity: i === stage ? 1 : 0, transition: FADE }} dangerouslySetInnerHTML={{ __html: markup }} />
      ))}
    </svg>
  );
}
