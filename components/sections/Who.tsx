"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { who } from "@/content/copy";

/** Each family's card colour: the site's warm tints, in turn. */
const TINT = ["bg-tint-peach", "bg-tint-sand", "bg-tint-apricot"] as const;

/**
 * Beat 6, is it for me? Three families instead of eight roles (Hick's law), as a horizontal
 * scroll (Harsh, 2026-12-07: "replace it with a horizontal scrolling element on scroll").
 * - The section pins and your scroll moves the row sideways: the title panel, then one large card
 *   per family (number, name, the roles as chips, what we do for them). Scrubbed 1:1 to the
 *   scroll, so it stops when you stop and runs back when you scroll up; a thin orange line along
 *   the foot shows how far along you are.
 * - Each card eases up into place as it enters (scrubbed to the same scroll).
 * - Reduced motion or no JS: no pin; the title and the three cards simply stack.
 */
export function Who() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const section = root.current!;
        const row = section.querySelector<HTMLElement>("[data-row]")!;
        const travel = () => Math.max(0, row.scrollWidth - section.clientWidth);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${travel()}`,
            pin: true,
            pinType: "transform",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        tl.to(row, { x: () => -travel() }, 0);
        tl.fromTo(section.querySelector("[data-progress]"), { scaleX: 0 }, { scaleX: 1 }, 0);

        // Each card rises into place as it comes in from the right.
        section.querySelectorAll<HTMLElement>("[data-card]").forEach((card) => {
          gsap.fromTo(
            card,
            { y: 60, rotate: 2 },
            {
              y: 0,
              rotate: 0,
              ease: "power2.out",
              scrollTrigger: { trigger: card, containerAnimation: tl, start: "left 95%", end: "left 55%", scrub: true },
            },
          );
        });

        return () => gsap.set([row, ...section.querySelectorAll("[data-card]")], { clearProps: "transform" });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="who" aria-labelledby="who-title" className="relative overflow-hidden bg-surface pinned:h-svh">
      <div className="flex h-full flex-col justify-center py-20 md:py-28 pinned:pb-14 pinned:pt-[calc(var(--header-h)+24px)]">
        <div
          data-row
          className="flex flex-col gap-6 px-5 md:px-10 pinned:w-max pinned:flex-row pinned:items-stretch pinned:gap-6 pinned:pr-[8vw] md:pinned:gap-8"
        >
          {/* The title panel. */}
          <div className="flex flex-col justify-between gap-8 pinned:w-[min(84vw,520px)] pinned:shrink-0 md:pinned:w-[min(40vw,560px)]">
            <div>
              <p className="flex items-center gap-2 text-[14px] font-semibold uppercase tracking-[0.06em] text-ink">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                Who it&apos;s for
              </p>
              <h2 id="who-title" className="display mt-5 max-w-[14ch] text-h2 text-balance">
                {who.title}
              </h2>
            </div>
            <p aria-hidden="true" className="hidden items-center gap-3 text-[15px] font-medium text-muted pinned:flex">
              Keep scrolling
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
            </p>
          </div>

          {/* One card per family. */}
          {who.families.map((f, i) => (
            <article
              key={f.id}
              data-card
              aria-labelledby={`who-${f.id}`}
              className={`flex flex-col justify-between gap-10 rounded-[32px] p-7 md:p-10 pinned:h-[min(62svh,560px)] pinned:w-[min(84vw,460px)] pinned:shrink-0 md:pinned:w-[min(44vw,520px)] ${TINT[i % TINT.length]}`}
            >
              <div className="flex items-start justify-between gap-6">
                <span className="display text-[clamp(56px,6vw,96px)] leading-[0.85] tracking-[-0.04em] text-accent">{String(i + 1).padStart(2, "0")}</span>
                <ul className="flex max-w-[60%] flex-wrap justify-end gap-2">
                  {f.roles.split(", ").map((r) => (
                    <li key={r} className="rounded-full bg-surface/80 px-3 py-1.5 text-[13px] font-semibold text-ink">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 id={`who-${f.id}`} className="display text-[clamp(40px,4.4vw,68px)] leading-[0.95] tracking-[-0.03em] text-ink">
                  {f.name}
                </h3>
                <p className="mt-5 max-w-[30ch] text-[clamp(18px,1.5vw,22px)] leading-[1.4] text-ink-2">{f.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* How far along the row you are. */}
      <span aria-hidden="true" className="absolute inset-x-5 bottom-6 hidden h-px bg-line md:inset-x-10 pinned:block">
        <span data-progress className="absolute inset-0 origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
      </span>
    </section>
  );
}
