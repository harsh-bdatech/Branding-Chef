"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { proof, type Quote } from "@/content/copy";
import { Reveal } from "@/components/motion/Reveal";

/** Resting drift (px per second) for each rail: faces a touch quicker than the words. */
const SPEED = { faces: 46, words: 38 } as const;

/**
 * Proof, straight after the story (rethought 2026-12-03 to carry trust): the people we have worked
 * with, by face and name, on one rail; what clients say, word for word, on a second rail running
 * the other way. Faces and quotes are deliberately separate: no face is paired with a quote
 * that isn't theirs.
 * - By default the two rails run on their own in opposite directions: faces to the left, quotes
 *   to the right (Harsh, 2026-12-07). They are already running before the section arrives, so they
 *   never start late.
 * - Scrolling adds a touch of push: the rails speed up with your scroll and follow its direction,
 *   then ease back to their own pace and direction; and each rail drifts a little further its own
 *   way as the section passes (scrubbed, so it tracks the scroll exactly).
 * - Hovering a rail eases it to a stop; the Pause button stops both (WCAG 2.2.2).
 * - Reduced motion or no JS: no movement; the faces and the quotes are plain grids.
 * Each rail's second copy only exists to make the loop seamless and is hidden from assistive tech.
 */
export function Proof() {
  const root = useRef<HTMLElement>(null);
  const api = useRef({ hold: (_rail: number, _on: boolean) => {}, stop: (_on: boolean) => {} });
  const [stopped, setStopped] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const section = root.current!;
        const tracks = Array.from(section.querySelectorAll<HTMLElement>("[data-rail]"));
        const rails = tracks.map((el) => ({ el, loop: null as gsap.core.Tween | null, held: false, ro: null as ResizeObserver | null }));
        let halted = false;
        // Scroll push: a signed boost from the scroll's speed, fading back to 0 (the rails' own pace).
        let kick = 0;

        const build = (r: (typeof rails)[number]) => {
          const set = r.el.firstElementChild as HTMLElement;
          const reverse = r.el.dataset.rail === "reverse";
          const speed = reverse ? SPEED.words : SPEED.faces;
          const at = r.loop ? r.loop.progress() : 0;
          const ts = r.loop ? r.loop.timeScale() : 1;
          r.loop?.kill();
          const w = set.offsetWidth;
          r.loop = gsap.fromTo(r.el, { x: reverse ? -w : 0 }, { x: reverse ? 0 : -w, duration: w / speed, ease: "none", repeat: -1, force3D: true });
          // Start far into the repeats so it can also run backwards without reaching the start.
          r.loop.totalTime(r.loop.duration() * 1000 + at * r.loop.duration());
          r.loop.timeScale(ts);
        };
        rails.forEach((r) => {
          build(r);
          r.ro = new ResizeObserver(() => build(r));
          r.ro.observe(r.el.firstElementChild as HTMLElement);
        });

        // One smoothing step per frame (no tween is started per scroll event): each rail's speed eases
        // toward its target (its own pace plus the scroll's push, or 0 when held or paused).
        const step = (_t: number, dt: number) => {
          const s = Math.min(dt, 100) / 1000;
          kick *= Math.exp(-s / 0.5);
          const ease = 1 - Math.exp(-s / 0.18);
          rails.forEach((r) => {
            if (!r.loop) return;
            const target = halted || r.held ? 0 : 1 + kick;
            const ts = r.loop.timeScale();
            r.loop.timeScale(ts + (target - ts) * ease);
          });
        };

        // Running from a screen before the section arrives until a screen after it leaves.
        const st = ScrollTrigger.create({
          trigger: section,
          start: "top bottom+=100%",
          end: "bottom top-=100%",
          onToggle: (self) => {
            rails.forEach((r) => (self.isActive ? r.loop?.play() : r.loop?.pause()));
            if (self.isActive) gsap.ticker.add(step);
            else gsap.ticker.remove(step);
          },
          onUpdate: (self) => {
            // Scrolling down pushes the rails on their way, scrolling up pushes them back.
            const v = gsap.utils.clamp(-3, 3, self.getVelocity() / 450);
            if (Math.abs(v) > 0.05 && (Math.sign(v) !== Math.sign(kick) || Math.abs(v) > Math.abs(kick))) kick = v;
          },
        });

        // A touch of scroll: each rail drifts a little further its own way as the section passes.
        const push = gsap.timeline({ scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } });
        push.fromTo(section.querySelector("[data-push='faces']"), { x: 90 }, { x: -90, ease: "none", force3D: true }, 0);
        push.fromTo(section.querySelector("[data-push='reverse']"), { x: -90 }, { x: 90, ease: "none", force3D: true }, 0);

        api.current.hold = (i, on) => {
          if (rails[i]) rails[i].held = on;
        };
        api.current.stop = (on) => {
          halted = on;
        };

        return () => {
          gsap.ticker.remove(step);
          st.kill();
          push.scrollTrigger?.kill();
          push.kill();
          rails.forEach((r) => {
            r.ro?.disconnect();
            r.loop?.kill();
            gsap.set(r.el, { clearProps: "transform" });
          });
        };
      });
    },
    { scope: root },
  );

  const toggle = () => {
    const next = !stopped;
    setStopped(next);
    api.current.stop(next);
  };

  const hover = (i: number) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && api.current.hold(i, true),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && api.current.hold(i, false),
  });
  // The rails fade out at the screen's edges under two still gradients (a mask on the moving rails
  // would be redrawn every frame).
  const fade = "pointer-events-none absolute inset-y-0 z-10 hidden w-[5%] from-ground to-transparent pinned:block";
  const track = "mx-auto max-w-[1360px] px-5 md:px-10 pinned:mx-0 pinned:flex pinned:w-max pinned:max-w-none pinned:px-0";

  return (
    <section ref={root} id="proof" aria-labelledby="proof-title" className="overflow-hidden py-20 md:py-32">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-x-10 gap-y-6 px-5 md:px-10">
        <Reveal>
          <h2 id="proof-title" className="display max-w-[14ch] text-h2 text-balance">
            {proof.title}
          </h2>
        </Reveal>
        <Reveal delay={0.08} className="flex flex-col items-start gap-5 min-[900px]:items-end">
          {/* VERIFY: "since 2019" and permission to show each face. */}
          <p className="max-w-[42ch] text-lede text-muted min-[900px]:text-right">{proof.body}</p>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={stopped}
            className="hidden min-h-11 items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-[14px] font-semibold text-ink pinned:inline-flex"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
              {stopped ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}
            </svg>
            {stopped ? "Play" : "Pause"}
          </button>
        </Reveal>
      </div>

      <div className="relative mt-12 md:mt-16">
        <span aria-hidden="true" className={`${fade} left-0 bg-linear-to-r`} />
        <span aria-hidden="true" className={`${fade} right-0 bg-linear-to-l`} />

        {/* The faces, running left. */}
        <div {...hover(0)}>
          <div data-push="faces">
            <div data-rail="faces" className={track}>
              <Faces />
              <Faces copy />
            </div>
          </div>
        </div>

        {/* The words, running right. */}
        <div {...hover(1)} className="mt-5">
          <div data-push="reverse">
            <div data-rail="reverse" className={track}>
              <Cards quotes={proof.quotes} />
              <Cards quotes={proof.quotes} copy />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faces({ copy = false }: { copy?: boolean }) {
  return (
    // VERIFY: permission to show each person as a client, before launch.
    <ul
      aria-hidden={copy || undefined}
      aria-label={copy ? undefined : "Clients"}
      className={`grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 pinned:flex pinned:gap-5 pinned:pr-5 ${copy ? "hidden pinned:flex" : ""}`}
    >
      {proof.people.map((p) => (
        <li key={p.slug}>
          <figure className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-stone pinned:w-[220px] md:pinned:w-[280px]">
            <Image src={`/clients/${p.slug}.webp`} alt={copy ? "" : p.name} fill sizes="(min-width: 768px) 280px, 220px" className="object-cover" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(transparent,rgb(15_16_18/0.78))]" />
            {/* Their position, as a pill in the top-right corner. */}
            <span className="absolute right-3 top-3 max-w-[calc(100%-24px)] truncate rounded-full bg-surface px-3 py-1.5 text-[12px] font-semibold leading-none text-ink shadow-rest md:text-[13px]">
              {p.role}
            </span>
            <figcaption className="absolute inset-x-4 bottom-4 text-surface">
              <span className="block text-[15px] font-semibold leading-snug md:text-[16px]">{p.name}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-surface/80 md:text-[13px]">{p.title}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

function Cards({ quotes, copy = false }: { quotes: readonly Quote[]; copy?: boolean }) {
  return (
    <ul
      aria-hidden={copy || undefined}
      aria-label={copy ? undefined : "What clients say"}
      className={`mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 pinned:mt-0 pinned:flex pinned:gap-5 pinned:pr-5 ${copy ? "hidden pinned:flex" : ""}`}
    >
      {quotes.map((q) => (
        <li key={q.name} className="flex">
          <figure className="flex w-full flex-col rounded-[20px] border border-line bg-surface p-7 shadow-rest pinned:w-[300px] md:p-8 md:pinned:w-[400px]">
            <span aria-hidden="true" className="display text-[56px] leading-[0.6] text-accent">
              &ldquo;
            </span>
            <blockquote className="display mt-4 text-[clamp(19px,1.5vw,22px)] leading-[1.4] tracking-[-0.01em] text-ink">{q.quote}</blockquote>
            <figcaption className="mt-auto flex items-center gap-3 pt-7">
              <span className="min-w-0 text-[14px] leading-[1.35]">
                <span className="block font-semibold text-ink">{q.name}</span>
                <span className="block text-muted">{q.role}</span>
              </span>
              <span className="ml-auto shrink-0 rounded-full bg-tint-peach px-2.5 py-1 text-[12px] font-semibold text-ink">{q.tag}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
