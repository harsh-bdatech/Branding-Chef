"use client";

import { Fragment, useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import { hero, heroFilm } from "@/content/copy";
import { BOOKING_HREF } from "@/lib/site";
import { PressLink } from "@/components/ui/Press";

type Task = { id: string; before: string; job: string; after: string };

/** The six tasks in reading order, each with its clip (a chapter of the hero film, in public/media/hero). */
const TASKS: Task[] = [...heroFilm.jobs, heroFilm.close];

/** Lines on a laptop: two tasks to a line. On phones and tablets every task gets a line of its own. */
const LINES = [[0, 1], [2, 3], [4], [5]];

/** What screen readers hear: the sentence once, plain (the visible one is split into letters). */
const SENTENCE = `${hero.title.before} ${hero.title.em}`;

const HOVER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * The hero (Harsh 2026-12-08): one centred sentence in an editorial serif, with a small looping clip
 * of the film beside each task:
 *
 *   We build your brand:
 *   the plan ⬭, the scripts ⬭,
 *   the shoot ⬭, the edit ⬭
 *   and the posting ⬭.
 *   You just approve ⬭.
 *
 * The tasks are orange italic. Every clip loops. Hovering a task sends a streak of light across the
 * word and its clip.
 * Load (as the loader lifts), modelled on Ochi's Awwwards SOTD hero, about 2 s in all:
 *   1. the letters rise out of their lines, tilting upright as they land, with no gaps yet;
 *   2. then, line by line, the words glide apart and each clip grows into its gap from a point
 *      while its picture settles from a zoom. The layout is final from the first paint and the
 *      words only move by transform, so the page never shifts (CLS 0).
 * The clips rest when the hero is off screen or the tab is hidden. No Pause button (Harsh
 * 2026-12-08, "remove pause the clip button"); reduced motion keeps them still instead.
 * Without JS or with reduced motion: the same sentence, every clip on its poster frame.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const api = useRef({ shine: (_i: number, _on: boolean) => {} });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const h1 = q("[data-sentence]")[0];
        const pills = q("[data-pill]");
        const frames = q("[data-frame]");
        const clips = q("[data-clip]") as HTMLVideoElement[];

        // ── The clips: all loop, from the moment their pill opens; they rest off screen ────
        let onScreen = true;
        const opened = new Set<number>();
        const play = (i: number) => onScreen && !document.hidden && clips[i].play().catch(() => {});
        const playAll = () => opened.forEach(play);
        const pauseAll = () => clips.forEach((v) => v.pause());
        // A clip the browser can't decode as VP9 retries as H.264.
        const retry = clips.map((v, i) => () => {
          if (!v.currentSrc.endsWith(".webm")) return;
          v.src = v.currentSrc.replace(/\.webm$/, ".mp4");
          v.load();
          if (opened.has(i)) play(i);
        });
        clips.forEach((v, i) => {
          v.muted = true;
          v.preload = "auto"; // ready by the time the loader lifts
          v.addEventListener("error", retry[i]);
        });
        const seen = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            onScreen = self.isActive;
            if (onScreen) playAll();
            else pauseAll();
          },
        });
        const onVisibility = () => (document.hidden ? pauseAll() : playAll());
        document.addEventListener("visibilitychange", onVisibility);

        // ── Load ────────────────────────────────────────────────────────────────────────────
        const chars = q("[data-c]");
        gsap.set(chars, { yPercent: 125, rotate: 9, transformOrigin: "0% 100%" });
        gsap.set(frames, { scale: 0 });
        gsap.set(q("[data-after]"), { autoAlpha: 0, y: 14 });

        let tl: gsap.core.Timeline | null = null;
        let live = true;
        const start = () => {
          if (!live) return;
          tl = gsap.timeline();
          // 1. The letters, in reading order. They start once the loader's curtain (lifting from the
          //    bottom, 0.9 s) is halfway up, so the rise is seen rather than played under it.
          tl.to(chars, { yPercent: 0, rotate: 0, duration: 1.1, ease: "power4.out", stagger: 0.009 }, 0.42);

          // 2. The clips, line by line. The layout is final from the first paint (the gaps are
          //    there); the words start slid together over the gaps and glide out to where they
          //    belong, so nothing on the page ever changes size or place: transform only, no shift.
          //    In a centred line, shutting a gap of width P moves the words left of it P/2 right
          //    and the words right of it P/2 left.
          const top = h1.getBoundingClientRect().top;
          const lh = parseFloat(getComputedStyle(h1).lineHeight);
          const row = (el: Element) => {
            const r = el.getBoundingClientRect();
            return Math.floor((r.top + r.height / 2 - top) / lh);
          };
          const mid = (el: Element) => {
            const r = el.getBoundingClientRect();
            return r.left + r.width / 2;
          };
          const rows = new Map<number, { words: HTMLElement[]; pills: HTMLElement[] }>();
          q("[data-m]").forEach((m) => {
            const k = row(m);
            if (!rows.has(k)) rows.set(k, { words: [], pills: [] });
            rows.get(k)!.words.push(m);
          });
          pills.forEach((p) => rows.get(row(p))?.pills.push(p));
          [...rows.values()]
            .filter((r) => r.pills.length)
            .forEach((r, n) => {
              const gaps = r.pills.map((p) => {
                const cs = getComputedStyle(p);
                return { at: mid(p), half: (p.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight)) / 2 };
              });
              // Each word, and each clip, moves with every gap in its line but its own.
              [...r.words, ...r.pills].forEach((el) => {
                const c = mid(el);
                gsap.set(el, { x: gaps.reduce((x, g) => x + (Math.abs(c - g.at) < 1 ? 0 : c < g.at ? g.half : -g.half), 0) });
              });
              tl!.add(() => {
                gsap.to([...r.words, ...r.pills], { x: 0, duration: 1.0, ease: "expo.inOut" });
                r.pills.forEach((p) => {
                  const i = pills.indexOf(p);
                  opened.add(i);
                  gsap.to(frames[i], { scale: 1, duration: 1.0, ease: "expo.inOut" });
                  gsap.fromTo(clips[i], { scale: 1.7 }, { scale: 1, duration: 1.6, ease: "expo.out", delay: 0.2 });
                  play(i);
                });
              }, 1.0 + n * 0.1);
            });
          // Everything is in its closed place: show the sentence (hidden while the loader is up,
          // globals.css › html.loading).
          gsap.set(h1, { visibility: "visible" });
          tl.to(q("[data-after]"), { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out" }, 1.4);
        };
        // The lines are measured, so wait for the serif (normally loaded long before the loader lifts).
        const off = onIntro(() => void document.fonts.ready.then(start));

        return () => {
          live = false;
          off();
          tl?.kill();
          seen.kill();
          document.removeEventListener("visibilitychange", onVisibility);
          clips.forEach((v, i) => v.removeEventListener("error", retry[i]));
          pauseAll();
        };
      });

      // ── Hover: a streak of light across the task and its clip ───────────────────────────
      mm.add(HOVER, () => {
        const q = gsap.utils.selector(root);
        const glints = q("[data-glint]");
        const bands = q("[data-band]");
        const copies = q("[data-copy]");
        const streaks = q("[data-streak]");
        const frames = q("[data-frame]");
        const busy = new Set<number>();
        gsap.set(streaks, { skewX: -18 });
        api.current.shine = (i, on) => {
          gsap.to(frames[i], { scale: on ? 1.06 : 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
          if (!on || busy.has(i)) return;
          busy.add(i);
          // The band (parked just left of the word) slides across it while the letters inside slide
          // back the same distance, so the bright copy stays exactly on the orange word.
          gsap.set([bands[i], copies[i]], { x: 0 });
          const a = q("[data-job]")[i].getBoundingClientRect();
          const b = copies[i].firstElementChild!.getBoundingClientRect();
          gsap.set(copies[i], { left: `+=${a.left - b.left}`, top: `+=${a.top - b.top}` });
          const d = glints[i].offsetWidth + bands[i].offsetWidth;
          const run = { duration: 0.95, ease: "power2.inOut" };
          gsap.to(bands[i], { x: d, ...run });
          gsap.to(copies[i], { x: -d, ...run });
          gsap.fromTo(streaks[i], { xPercent: 0 }, { xPercent: 330, ...run, delay: 0.12, onComplete: () => void busy.delete(i) });
        };
        return () => {
          api.current.shine = () => {};
        };
      });
    },
    { scope: root, dependencies: [] },
  );

  const hover = (i: number) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && api.current.shine(i, true),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && api.current.shine(i, false),
  });

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="relative flex min-h-svh items-center px-5 pb-12 pt-[calc(var(--header-h)+28px)] md:px-10">
      <div className="mx-auto w-full max-w-[1280px] text-center">
        <h1 id="hero-title">
          <span className="sr-only">{SENTENCE}</span>
          <span
            data-sentence
            aria-hidden="true"
            className="block font-serif text-[clamp(34px,10.8vw,56px)] font-normal leading-[1.04] tracking-[-0.025em] text-ink lg:whitespace-nowrap lg:text-[clamp(64px,min(6.9vw,10.6svh),124px)] lg:leading-[1.0]"
          >
            <span className="block">
              {heroFilm.lead.map((w, k) => (
                <Fragment key={w}>
                  {k > 0 && " "}
                  <Word text={w} />
                </Fragment>
              ))}
            </span>
            {LINES.map((line) => (
              <span key={line.join()} className="block">
                {line.map((i, k) => (
                  <Fragment key={i}>
                    {k > 0 && " "}
                    <span className="block whitespace-nowrap lg:inline" {...hover(i)}>
                      <TaskWords task={TASKS[i]} />
                    </span>
                  </Fragment>
                ))}
              </span>
            ))}
          </span>
        </h1>

        <div data-after className="mt-8 flex flex-wrap items-center justify-center gap-3 md:mt-11">
          <PressLink href={BOOKING_HREF} className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-[16px] font-semibold text-ink no-underline">
            {hero.primary} →
          </PressLink>
        </div>
      </div>
      {/* The page's first paint waits for this (app/layout.tsx › rel="expect"). */}
      <span id="hero-end" hidden />
    </section>
  );
}

/** "the plan ⬭," — the words, the task in orange italic (with its glint), its clip, the punctuation. */
function TaskWords({ task }: { task: Task }) {
  return (
    <>
      {task.before.split(" ").map((w) => (
        <Fragment key={w}>
          <Word text={w} />{" "}
        </Fragment>
      ))}
      <Word text={task.job} className="relative pr-[0.04em] italic text-accent" job>
        {/* The glint: a soft band of light whose letters line up with the word underneath. It lives
            inside the word's mask, so the word and its glint move as one. */}
        <span data-glint aria-hidden="true" className="pointer-events-none absolute -inset-x-[0.1em] inset-y-0 overflow-hidden">
          <span
            data-band
            className="absolute inset-y-0 -left-[1.1em] w-[1.1em] overflow-hidden [mask-image:linear-gradient(100deg,transparent_15%,#000_50%,transparent_85%)]"
          >
            <span data-copy className="absolute left-[1.2em] top-[0.16em] whitespace-nowrap italic text-surface">
              <Letters text={task.job} />
            </span>
          </span>
        </span>
      </Word>
      <Pill id={task.id} />
      {task.after && <Word text={task.after} />}
    </>
  );
}

/** One word, its letters in a line mask so they can rise into place (clipped top and bottom only). */
function Word({ text, className = "", job = false, children }: { text: string; className?: string; job?: boolean; children?: React.ReactNode }) {
  return (
    <span data-m className={`-mb-[0.22em] -mt-[0.16em] inline-block overflow-x-visible overflow-y-clip pb-[0.22em] pt-[0.16em] ${className}`}>
      <Letters text={text} rise job={job} />
      {children}
    </span>
  );
}

function Letters({ text, rise = false, job = false }: { text: string; rise?: boolean; job?: boolean }) {
  return (
    <>
      {[...text].map((c, k) => (
        <span key={k} data-c={rise ? "" : undefined} data-job={job && k === 0 ? "" : undefined} className="inline-block">
          {c}
        </span>
      ))}
    </>
  );
}

/**
 * A looping clip of that task, set in the line like a word: a capsule as tall as a capital, on the
 * baseline. While the loader is up it waits at scale 0 (globals.css › html.loading); the load
 * grows it.
 */
function Pill({ id }: { id: string }) {
  return (
    <span data-pill aria-hidden="true" className="relative ml-[0.16em] mr-[0.08em] inline-block h-[0.66em] w-[1.34em]">
      <span data-frame className="absolute inset-0 overflow-hidden rounded-full bg-ink shadow-[0_0.08em_0.22em_-0.08em_rgb(15_16_18/0.45)]">
        {/* The poster as an image: what reduced motion and no-JS visitors see. */}
        <img src={`/media/hero/${id}.webp`} alt="" width={640} height={360} decoding="async" className="absolute inset-0 size-full object-cover" />
        {/* Loads nothing until the script asks (only when motion is allowed). */}
        <video
          data-clip
          muted
          loop
          playsInline
          disablePictureInPicture
          preload="none"
          poster={`/media/hero/${id}.webp`}
          className="absolute inset-0 size-full object-cover"
        >
          <source src={`/media/hero/${id}.webm`} type="video/webm" />
          <source src={`/media/hero/${id}.mp4`} type="video/mp4" />
        </video>
        {/* The glint on the clip */}
        <span
          data-streak
          className="pointer-events-none absolute inset-y-0 -left-[60%] w-1/2 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.62),transparent)]"
        />
      </span>
    </span>
  );
}
