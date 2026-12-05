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
 * - Both rails drift on their own, speed up with your (Lenis) scroll and follow its direction,
 *   then settle back. They only run while the section is on screen.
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
        const tracks = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-rail]"));
        const rails = tracks.map((el) => ({ el, loop: null as gsap.core.Tween | null, held: false, ro: null as ResizeObserver | null }));
        let dir = 1;
        let halted = false;

        const build = (r: (typeof rails)[number]) => {
          const set = r.el.firstElementChild as HTMLElement;
          const reverse = r.el.dataset.rail === "reverse";
          const speed = reverse ? SPEED.words : SPEED.faces;
          const at = r.loop ? r.loop.progress() : 0;
          r.loop?.kill();
          const w = set.offsetWidth;
          r.loop = gsap.fromTo(r.el, { x: reverse ? -w : 0 }, { x: reverse ? 0 : -w, duration: w / speed, ease: "none", repeat: -1, paused: true });
          // Start far into the repeats so it can also run backwards without reaching the start.
          r.loop.totalTime(r.loop.duration() * 1000 + at * r.loop.duration());
          r.loop.timeScale(r.held || halted ? 0 : dir);
          if (ScrollTrigger.isInViewport(root.current!, 0)) r.loop.play();
        };
        rails.forEach((r) => {
          build(r);
          r.ro = new ResizeObserver(() => build(r));
          r.ro.observe(r.el.firstElementChild as HTMLElement);
        });

        const settle = (r: (typeof rails)[number], to: number, duration: number) =>
          r.loop && gsap.to(r.loop, { timeScale: to, duration, ease: "power2.out", overwrite: true });

        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => rails.forEach((r) => (self.isActive ? r.loop?.play() : r.loop?.pause())),
          onUpdate: (self) => {
            if (halted) return;
            const v = self.getVelocity();
            if (Math.abs(v) < 20) return;
            dir = v < 0 ? -1 : 1;
            const boost = 1 + Math.min(Math.abs(v) / 450, 3);
            rails.forEach((r) => {
              if (r.held || !r.loop) return;
              gsap.to(r.loop, { timeScale: dir * boost, duration: 0.25, ease: "power2.out", overwrite: true, onComplete: () => settle(r, dir, 1.2) });
            });
          },
        });

        api.current.hold = (i, on) => {
          const r = rails[i];
          if (!r) return;
          r.held = on;
          if (!halted) settle(r, on ? 0 : dir, 0.6);
        };
        api.current.stop = (on) => {
          halted = on;
          rails.forEach((r) => settle(r, on || r.held ? 0 : dir, on ? 0.4 : 0.6));
        };

        return () => {
          st.kill();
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
  const edge = "pinned:[mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]";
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

      {/* The faces. */}
      <Reveal delay={0.1} className="mt-12 md:mt-16">
        <div {...hover(0)} className={edge}>
          <div data-rail="faces" className={track}>
            <Faces />
            <Faces copy />
          </div>
        </div>
      </Reveal>

      {/* The words, running the other way. */}
      <Reveal delay={0.16} className="mt-5">
        <div {...hover(1)} className={edge}>
          <div data-rail="reverse" className={track}>
            <Cards quotes={proof.quotes} />
            <Cards quotes={proof.quotes} copy />
          </div>
        </div>
      </Reveal>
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
            <span className="absolute right-3 top-3 max-w-[calc(100%-24px)] truncate rounded-full bg-surface/90 px-3 py-1.5 text-[12px] font-semibold leading-none text-ink shadow-rest backdrop-blur-sm md:text-[13px]">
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
            <span aria-hidden="true" className="display text-[56px] leading-[0.6] text-accent-ink">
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
