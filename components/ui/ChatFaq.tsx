"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";

/** `meta` is an optional small line under the question (used by "Who it's for" for the roles). */
export type ChatFaqItem = { q: string; a: string; meta?: string };

/** Open question width, as on two26.studio: half the column on desktop, three quarters below 992px. */
const openWidth = () => (window.innerWidth >= 992 ? "50%" : "75%");

/**
 * The FAQ as a conversation (Harsh, 2026-12-05). Mechanics follow two26.studio's FAQ, inspected live.
 * - Each question is a bubble (#F2E3DA, 80px radius, square bottom-left corner). The first is open
 *   on load, and one is always open: clicking the open question does nothing.
 * - Open: the question narrows to 50% (75% below 992px) and gains a 1px orange border (0.45s,
 *   power2.out). The answer bubble grows from its bottom-right corner, height 0 to auto and scale
 *   0 to 1 (0.5s, back.out(1.6), from 0.05s). The avatar pops in (0.45s, back.out(2), from 0.15s).
 *   The text rises 20px and fades in (0.4s, from 0.35s).
 * - Close: the text drops 15px and fades out (0.22s). The avatar shrinks (0.25s, from 0.12s). The
 *   bubble scales and collapses into its corner (0.4s, from 0.15s). The question widens back to 100%
 *   and loses its border (0.45s, from 0.18s).
 * - The avatar is BrandingChef's chef mark on an orange disc, so the answers come "from us".
 * - Buttons with aria-expanded and aria-controls, with labelled regions. Without JS, every answer
 *   shows (globals.css). With reduced motion, the end states apply at once.
 */
export function ChatFaq({ items }: { items: ChatFaqItem[] }) {
  const root = useRef<HTMLUListElement>(null);
  const active = useRef(0);
  const [open, setOpen] = useState(0);
  const id = useId();

  const parts = (i: number) => {
    const item = root.current!.querySelectorAll<HTMLElement>("[data-faq-item]")[i];
    return {
      q: item.querySelector<HTMLElement>("[data-q]")!,
      a: item.querySelector<HTMLElement>("[data-a]")!,
      logo: item.querySelector<HTMLElement>("[data-logo]")!,
      text: item.querySelector<HTMLElement>("[data-text]")!,
    };
  };

  // Starting state, set the same way two26 does (the server markup matches it, so nothing jumps).
  const { contextSafe } = useGSAP(
    () => {
      items.forEach((_, i) => {
        const { q, a, logo, text } = parts(i);
        if (i === 0) {
          gsap.set(q, { borderWidth: "1px", width: openWidth() });
          gsap.set(a, { height: "auto", display: "flex", overflow: "visible", scale: 1, opacity: 1, transformOrigin: "right bottom" });
          gsap.set(logo, { scale: 1 });
          gsap.set(text, { opacity: 1, y: 0 });
        } else {
          gsap.set(q, { borderWidth: "0px", width: "100%" });
          gsap.set(a, { height: 0, display: "none", overflow: "hidden", scale: 0, opacity: 0, transformOrigin: "right bottom" });
          gsap.set(logo, { scale: 0 });
          gsap.set(text, { opacity: 0, y: 20 });
        }
      });
      const onResize = () => gsap.set(parts(active.current).q, { width: openWidth() });
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    },
    { scope: root },
  );

  const openItem = contextSafe((i: number) => {
    const { q, a, logo, text } = parts(i);
    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.to(q, { width: openWidth(), borderWidth: "1px", duration: 0.45 }, 0);
    gsap.set(a, { display: "flex", overflow: "hidden", opacity: 1 });
    tl.fromTo(a, { height: 0, scale: 0 }, { height: "auto", scale: 1, duration: 0.5, ease: "back.out(1.6)", onComplete: () => void gsap.set(a, { overflow: "visible" }) }, 0.05);
    tl.to(logo, { scale: 1, duration: 0.45, ease: "back.out(2)" }, 0.15);
    tl.to(text, { opacity: 1, y: 0, duration: 0.4 }, 0.35);
    if (window.matchMedia(REDUCED).matches) tl.progress(1);
  });

  const closeItem = contextSafe((i: number) => {
    const { q, a, logo, text } = parts(i);
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
    tl.to(text, { opacity: 0, y: 15, duration: 0.22, ease: "power2.in" }, 0);
    tl.to(logo, { scale: 0, duration: 0.25, ease: "power2.in" }, 0.12);
    gsap.set(a, { overflow: "hidden" });
    tl.to(a, { scale: 0, height: 0, opacity: 0, duration: 0.4, onComplete: () => void gsap.set(a, { display: "none" }) }, 0.15);
    tl.to(q, { width: "100%", borderWidth: "0px", duration: 0.45, ease: "power2.out" }, 0.18);
    if (window.matchMedia(REDUCED).matches) tl.progress(1);
  });

  const choose = (i: number) => {
    if (i === active.current) return; // one answer always stays open
    closeItem(active.current);
    openItem(i);
    active.current = i;
    setOpen(i);
  };

  return (
    <ul ref={root} className="flex flex-col gap-4">
      {items.map((item, i) => {
        const first = i === 0;
        return (
          <li key={i} data-faq-item className="flex flex-col gap-2">
            <h3 className="contents">
              <button
                data-q
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={open === i}
                aria-controls={`${id}-a${i}`}
                onClick={() => choose(i)}
                className={`flex min-h-[56px] items-center rounded-[80px] rounded-bl-none border-solid border-accent bg-paper-2 py-4 pl-6 pr-6 text-left font-sans text-[16px] font-medium leading-[1.25] sm:py-5 sm:pl-8 sm:pr-8 sm:text-[18px] sm:leading-[1.2] text-ink-2 ${first ? "w-3/4 border min-[992px]:w-1/2" : "w-full border-0"}`}
              >
                {item.meta ? (
                  <span className="flex flex-col gap-1.5">
                    <span>{item.q}</span>
                    <span className="text-[14px] font-normal leading-[1.3] text-muted">{item.meta}</span>
                  </span>
                ) : (
                  item.q
                )}
              </button>
            </h3>
            <div
              data-a
              data-faq-answer
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              className="flex-row items-end justify-end gap-2"
              style={first ? { display: "flex" } : { display: "none", height: 0, opacity: 0, transform: "scale(0)" }}
            >
              <div className="max-w-[84%] rounded-[24px] rounded-br-none border border-black/20 bg-paper px-5 py-4 sm:max-w-[68%] sm:rounded-[32px] sm:rounded-br-none sm:py-6 sm:pl-8 sm:pr-8 md:pr-16">
                <p data-text data-faq-text className="font-sans text-[16px] leading-[1.4] text-ink-2 sm:text-[18px] sm:leading-[1.32]" style={first ? undefined : { opacity: 0, transform: "translateY(20px)" }}>
                  {item.a}
                </p>
              </div>
              {/* The chef on his own (no disc behind him), mirrored so his pointing hand points at the answer (Harsh, 2026-12-07). */}
              <span data-logo aria-hidden="true" className="block size-11 shrink-0 sm:size-[58px]" style={first ? undefined : { transform: "scale(0)" }}>
                <Image src="/brand/mascot.png" alt="" width={58} height={58} className="size-full -scale-x-100" />
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
