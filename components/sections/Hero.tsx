"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import { hero } from "@/content/copy";
import { BOOKING_HREF } from "@/lib/site";
import { PressLink } from "@/components/ui/Press";

const STEPS = hero.steps.length;
const STATES = STEPS + 1; // the five jobs, then "You just approve."
const NAMES = [...hero.steps.map((s) => s.name), hero.final.name];

/**
 * The hook that explains itself (DESIGN.md › Hero story; after Kiss's one-headline-that-changes and
 * the branding people's faded list, both Awwwards 2026). One sentence sits still on screen while
 * your scroll rewrites it: "We plan your brand / script your ideas / film your story / edit your
 * content / post everywhere." (verb and object swap together) and it
 * lands on "You just approve." Under it, one plain line says what that step is and what's left
 * for you; beside it, all six steps are listed so the whole job is visible at a glance, the
 * current one in full ink. The stage is CSS-sticky inside a tall section (no GSAP pin); each
 * state owns an equal stretch of scroll and swaps in 0.45–0.6s on the site's ease-out.
 * Server HTML already carries state 0 (inline opacities), so nothing stacks before GSAP runs.
 * Without JS or with reduced motion there is no sticky stage: the full sentence is the H1 and
 * the steps are a plain list. The stage is decorative (aria-hidden); the static version stays in
 * the DOM for assistive tech.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const verbs = q("[data-verb]");
        const l1 = q("[data-l1]");
        const l2 = q("[data-l2]");
        const objs = q("[data-obj]");
        const details = q("[data-detail]");
        const items = q("[data-item]");
        const dots = q("[data-dot]");
        const segs = q("[data-seg]");
        const hint = q("[data-hint]");

        const show = (el: Element) => gsap.set(el, { yPercent: 0, y: 0, opacity: 1 });
        const hide = (el: Element) => gsap.set(el, { yPercent: 100, opacity: 0 });
        verbs.forEach((el, i) => (i ? hide(el) : show(el)));
        objs.forEach((el, i) => (i ? hide(el) : show(el)));
        l1.forEach((el, i) => (i ? hide(el) : show(el)));
        l2.forEach((el, i) => (i ? hide(el) : show(el)));
        details.forEach((el, i) => gsap.set(el, i ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }));
        items.forEach((el, i) => gsap.set(el, { opacity: i ? 0.28 : 1 }));
        dots.forEach((el, i) => gsap.set(el, { opacity: i ? 0 : 1 }));
        segs.forEach((el, i) => gsap.set(el, { scaleX: i ? 0 : 1 }));

        /** Masked swap: the old line leaves the way you're scrolling, the new one arrives from the other side. */
        const swap = (els: Element[], from: number, to: number, dir: number, delay = 0) => {
          els.forEach((el, i) => {
            if (i !== from && i !== to) {
              gsap.killTweensOf(el);
              hide(el);
            }
          });
          gsap.to(els[from], { yPercent: -100 * dir, opacity: 0, duration: 0.45, ease: "power3.inOut", delay, overwrite: true });
          gsap.fromTo(els[to], { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "power3.out", delay: delay + 0.08, overwrite: true });
        };

        let cur = 0;
        const go = (next: number) => {
          if (next === cur) return;
          const dir = next > cur ? 1 : -1;
          const vFrom = Math.min(cur, STEPS - 1);
          const vTo = Math.min(next, STEPS - 1);
          const layerFrom = cur < STEPS ? 0 : 1;
          const layerTo = next < STEPS ? 0 : 1;

          if (layerFrom !== layerTo) {
            // Into or out of "You just approve.": both lines change, so both swap, line 1 leading.
            if (layerTo === 0) {
              verbs.forEach((el, i) => (i === vTo ? show(el) : hide(el)));
              objs.forEach((el, i) => (i === vTo ? show(el) : hide(el)));
            }
            swap(l1, layerFrom, layerTo, dir);
            swap(l2, layerFrom, layerTo, dir, 0.06);
          } else if (vFrom !== vTo) {
            swap(verbs, vFrom, vTo, dir);
            swap(objs, vFrom, vTo, dir, 0.06); // what we do it to changes with the verb
          }

          details.forEach((el, i) => {
            if (i === next) gsap.fromTo(el, { opacity: 0, y: 12 * dir }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", delay: 0.12, overwrite: true });
            else gsap.to(el, { opacity: 0, y: -12 * dir, duration: 0.25, ease: "power2.in", overwrite: true });
          });
          items.forEach((el, i) => gsap.to(el, { opacity: i === next ? 1 : 0.28, duration: 0.3, ease: "power3.out", overwrite: true }));
          dots.forEach((el, i) => gsap.to(el, { opacity: i === next ? 1 : 0, duration: 0.3, ease: "power3.out", overwrite: true }));
          segs.forEach((el, i) => gsap.to(el, { scaleX: i <= next ? 1 : 0, duration: 0.35, ease: "power3.out", overwrite: true }));
          gsap.to(hint, { opacity: next === 0 ? 1 : 0, duration: 0.3, ease: "power3.out", overwrite: true });
          cur = next;
        };

        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => go(Math.min(STATES - 1, Math.floor(self.progress * STATES))),
        });

        // First load: the stage sets itself in as the intro fades (only when the intro is showing).
        if (document.documentElement.classList.contains("loading")) {
          const rise = q("[data-rise]");
          const rest = q("[data-enter]");
          gsap.set(rise, { yPercent: 110 });
          gsap.set(rest, { opacity: 0, y: 16 });
          return onIntro(() => {
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
            tl.to(rise, { yPercent: 0, duration: 0.8, stagger: 0.08 }, 0.15);
            tl.to(rest, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.4);
          });
        }
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="relative px-5 md:px-10 pinned:h-[400svh]">
      <div className="pt-32 pb-16 md:pt-40 pinned:sticky pinned:top-0 pinned:flex pinned:h-svh pinned:flex-col pinned:justify-center pinned:pb-10 pinned:pt-[calc(var(--header-h)+8px)]">
        <div className="mx-auto grid w-full max-w-[1360px] gap-x-6 min-[900px]:grid-cols-12 min-[900px]:items-center">
          <div className="min-[900px]:col-span-8">
            {/* Phones: six segments show where you are in the story. */}
            <div data-enter aria-hidden="true" className="mb-8 hidden gap-1.5 pinned:flex min-[900px]:pinned:hidden">
              {NAMES.map((n, i) => (
                <span key={n} className="relative h-1 flex-1 overflow-hidden rounded-full bg-line">
                  <span data-seg style={i ? { transform: "scaleX(0)" } : undefined} className="absolute inset-0 origin-left rounded-full bg-accent" />
                </span>
              ))}
            </div>

            <p data-enter className="text-[14px] font-semibold text-ink-2 md:text-[15px]">
              {hero.eyebrow}
            </p>

            {/* The full sentence, and the plain list of steps: shown without JS or motion, always read by screen readers. */}
            <div className="pinned:sr-only">
              <h1 id="hero-title" className="display mt-5 max-w-[19ch] text-hero tracking-[-0.035em]">
                {hero.title.before} <span className="block text-accent">{hero.title.em}</span>
              </h1>
              <ol className="mt-10 grid max-w-[900px] gap-x-8 gap-y-6 sm:grid-cols-2">
                {hero.steps.map((s, i) => (
                  <li key={s.word} className="border-t border-line pt-4">
                    <p className="text-[13px] font-semibold tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</p>
                    <h2 className="display mt-1 text-h3 font-medium tracking-[-0.02em]">{s.name}</h2>
                    <p className="mt-2 text-ink-2">{s.detail}</p>
                    <p className="mt-2 text-[15px] text-muted">
                      {hero.youLabel}: {s.you}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* The stage: one sentence whose verb your scroll rewrites. */}
            <div aria-hidden="true" className="hidden pinned:block">
              <p className="display mt-5 text-story leading-[1] tracking-[-0.04em]">
                <Line>
                  <span data-l1 className="whitespace-nowrap">
                    We{" "}
                    <span className="inline-grid overflow-clip pb-[0.14em] -mb-[0.14em] align-bottom [&>*]:col-start-1 [&>*]:row-start-1">
                      {hero.steps.map((s, i) => (
                        <span key={s.word} data-verb style={i ? { opacity: 0 } : undefined} className="text-accent">
                          {s.word}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span data-l1 style={{ opacity: 0 }} className="whitespace-nowrap">
                    {hero.final.line1}
                  </span>
                </Line>
                <Line>
                  <span data-l2 className="inline-grid whitespace-nowrap overflow-clip pb-[0.14em] -mb-[0.14em] [&>*]:col-start-1 [&>*]:row-start-1">
                    {hero.steps.map((s, i) => (
                      <span key={s.word} data-obj style={i ? { opacity: 0 } : undefined}>
                        {s.object}
                      </span>
                    ))}
                  </span>
                  <span data-l2 style={{ opacity: 0 }} className="whitespace-nowrap text-accent">
                    {hero.final.line2}
                  </span>
                </Line>
              </p>

              <div data-enter className="mt-8 grid min-h-[120px] max-w-[52ch] md:mt-10 [&>*]:col-start-1 [&>*]:row-start-1">
                {hero.steps.map((s, i) => (
                  <div key={s.word} data-detail style={i ? { opacity: 0 } : undefined}>
                    <p className="text-lede text-ink-2">{s.detail}</p>
                    <p className="mt-4 inline-flex flex-wrap items-center gap-x-2 rounded-full bg-tint-peach px-3.5 py-1.5 text-[14px] text-ink">
                      <span className="font-semibold">{hero.youLabel}:</span>
                      {s.you}
                    </p>
                  </div>
                ))}
                <div data-detail style={{ opacity: 0 }}>
                  <p className="text-lede text-ink-2">{hero.final.detail}</p>
                </div>
              </div>
            </div>

            <div data-enter className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 md:mt-10">
              <PressLink href={BOOKING_HREF} data-hero-cta className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-[16px] font-semibold text-ink no-underline">
                {hero.primary} →
              </PressLink>
              <span data-hint aria-hidden="true" className="hidden text-[14px] text-muted pinned:inline">
                Scroll to see how it works ↓
              </span>
            </div>
          </div>

          {/* Wide screens: the whole job at a glance, the current step in full ink. */}
          <ol data-enter aria-hidden="true" className="hidden min-[900px]:col-span-3 min-[900px]:col-start-10 min-[900px]:pinned:block">
            {NAMES.map((n, i) => (
              <li key={n} data-item style={i ? { opacity: 0.28 } : undefined} className="flex items-center gap-4 border-b border-line py-3.5 last:border-b-0">
                <span className="w-6 text-[13px] font-semibold tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="display text-[clamp(20px,1.8vw,28px)] tracking-[-0.02em]">{n}</span>
                <span data-dot style={i ? { opacity: 0 } : undefined} className="ml-auto size-2 rounded-full bg-accent" />
              </li>
            ))}
          </ol>
        </div>
      </div>
      {/* The page's first paint waits for this (app/layout.tsx › rel="expect"). */}
      <span id="hero-end" hidden />
    </section>
  );
}

/** One line of the sentence: a mask, a rise wrapper for the first entrance, and stacked layers. */
function Line({ children }: { children: React.ReactNode }) {
  return (
    <span className="block overflow-clip pb-[0.14em] -mb-[0.14em]">
      <span data-rise className="grid [&>*]:col-start-1 [&>*]:row-start-1">
        {children}
      </span>
    </span>
  );
}
