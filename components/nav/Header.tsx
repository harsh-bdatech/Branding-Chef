"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, type Variants } from "motion/react";
import { useReducedMotion, EASE } from "@/lib/motion";
import { BOOKING_HREF, NAV } from "@/lib/site";
import { getLenis } from "@/lib/lenis";
import { PressLink } from "@/components/ui/Press";
import { LogoChef } from "@/components/nav/LogoChef";

const ROLL = { duration: 0.32, ease: EASE } as const;
const letterOut: Variants = { rest: { y: "0%", transition: ROLL }, hover: { y: "-100%", transition: ROLL } };
const letterIn: Variants = { rest: { y: "100%", transition: ROLL }, hover: { y: "0%", transition: ROLL } };
const stagger: Variants = { rest: { transition: { staggerChildren: 0.012 } }, hover: { transition: { staggerChildren: 0.018 } } };

/**
 * The header (DESIGN.md › Navigation, redesigned 2026-12-03).
 * - Wide screens: logo left; the four links centred in a soft segmented pill, with a white thumb
 *   that slides to the section you are reading; an ink "Book a free strategy call" button right,
 *   with an orange arrow disc. Hovering a link rolls its letters up one after another; hovering
 *   the button sends its arrow through the disc.
 * - At the top of the page it sits on the page itself; once you scroll, a white floating pill
 *   fades in behind it, and a thin orange line along the pill's bottom edge fills as you read down
 *   the page. Nothing moves, resizes or reflows: only layers fade.
 * - Phones: logo and a "Menu" pill. It opens a full-screen dark menu: big numbered links rising
 *   in one after another, a dot on the current section, the orange booking button at the foot.
 *   Scroll is held while it's open; Esc closes it; Tab stays inside it.
 */
export function Header() {
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const sheet = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { scrollY, scrollYProgress } = useScroll();

  // Scroll-spy: the last section whose top has passed a reading line 40% down the screen, until
  // the footer takes over. React only re-renders when the answer changes.
  const spy = () => {
    const line = window.innerHeight * 0.4;
    let id: string | null = null;
    for (const n of NAV) {
      const el = document.getElementById(n.id);
      if (el && el.getBoundingClientRect().top <= line) id = n.id;
    }
    // The footer sits under the page; it takes over once the page's end rises past the line.
    const main = document.getElementById("main");
    if (main && main.getBoundingClientRect().bottom <= line) id = null;
    setActive(id);
  };
  useMotionValueEvent(scrollY, "change", (y) => {
    setSolid(y > 24);
    spy();
  });
  useEffect(spy, []);

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const first = window.setTimeout(() => sheet.current?.querySelector<HTMLElement>("a")?.focus(), 120);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !sheet.current) return;
      const items = [menuButton.current, ...sheet.current.querySelectorAll<HTMLElement>("a")].filter(Boolean) as HTMLElement[];
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1;
      e.preventDefault();
      items[next].focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      menuButton.current?.focus();
    };
  }, [open]);

  const t = reduce ? { duration: 0 } : { duration: 0.35, ease: EASE };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
      {/* The phone menu sits under the bar, filling the screen. */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={sheet}
            id="mobile-menu"
            key="sheet"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.35, ease: EASE, delay: 0.05 } }}
            transition={{ duration: 0.5, ease: EASE }}
            className="fixed inset-0 z-0 flex flex-col bg-night px-5 pb-8 pt-[calc(var(--header-h)+32px)] text-surface min-[900px]:hidden"
          >
            <ul>
              {NAV.map((n, i) => (
                <li key={n.id} className="overflow-hidden border-b border-white/10">
                  <motion.a
                    href={`#${n.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === n.id ? "true" : undefined}
                    initial={reduce ? false : { y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={reduce ? undefined : { y: "-100%", transition: { duration: 0.25, ease: EASE } }}
                    transition={{ duration: 0.55, ease: EASE, delay: reduce ? 0 : 0.15 + i * 0.06 }}
                    className="flex min-h-[76px] items-center gap-4 text-surface no-underline"
                  >
                    <span className="w-7 text-[13px] font-semibold tabular-nums text-night-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span className="display text-[40px] leading-none tracking-[-0.03em]">{n.label}</span>
                    {active === n.id && <span aria-hidden="true" className="ml-auto size-2.5 rounded-full bg-accent" />}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : 0.45 }} className="mt-auto">
              <PressLink
                href={BOOKING_HREF}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center justify-center rounded-full bg-accent text-[16px] font-semibold text-ink no-underline"
              >
                Book a free strategy call →
              </PressLink>
              <p className="mt-5 text-center text-[13px] text-night-muted">Crafting your legacy.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 mx-auto max-w-[1400px]">
        {/* The floating pill: fades in once the page has moved, with reading progress along its foot. */}
        <motion.div
          data-header-pill
          aria-hidden="true"
          initial={false}
          animate={{ opacity: solid && !open ? 1 : 0 }}
          transition={t}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full border border-line bg-surface shadow-rest"
        >
          <motion.span style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent" />
        </motion.div>

        <nav aria-label="Main" className="relative flex h-14 items-center gap-3 pl-4 pr-1.5 md:h-16 md:pl-6 md:pr-2">
          <a href="#top" aria-label="BrandingChef, back to top" onClick={() => setOpen(false)} className="flex min-h-11 shrink-0 items-center">
            {/* The original logo on load; the chef cooks as you scroll. Stays mounted while the menu is open, so his progress is never lost. */}
            <LogoChef className={open ? "hidden" : "h-8 md:h-9"} />
            {open && <Image src="/brand/logo-on-dark-crop.webp" alt="" width={480} height={155} sizes="140px" className="h-8 w-auto md:h-9" />}
          </a>

          <ul className="mx-auto hidden items-center rounded-full bg-stone/80 p-1 min-[900px]:flex">
            {NAV.map((n) => {
              const on = active === n.id;
              return (
                <li key={n.id}>
                  <motion.a
                    href={`#${n.id}`}
                    aria-current={on ? "true" : undefined}
                    initial="rest"
                    animate="rest"
                    whileHover="hover"
                    whileFocus="hover"
                    className="relative inline-flex min-h-10 items-center rounded-full px-4 text-[14px] font-medium text-ink no-underline"
                  >
                    {on && <motion.span layoutId="nav-thumb" transition={t} aria-hidden="true" className="absolute inset-0 rounded-full bg-surface shadow-rest" />}
                    <Roll text={n.label} still={reduce} />
                  </motion.a>
                </li>
              );
            })}
          </ul>

          <PressLink
            href={BOOKING_HREF}
            className="ml-auto hidden min-h-11 shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-ink py-1.5 pl-5 pr-1.5 text-[14px] font-semibold text-surface no-underline sm:inline-flex min-[900px]:ml-0"
          >
            <span className="hidden min-[1100px]:inline">Book a free strategy call</span>
            <span className="min-[1100px]:hidden">Book a call</span>
            <span aria-hidden="true" className="relative grid size-8 place-items-center overflow-hidden rounded-full bg-accent text-ink">
              <Arrow variants={{ rest: { x: "0%" }, hover: { x: "160%" } }} />
              <Arrow className="absolute" variants={{ rest: { x: "-160%" }, hover: { x: "0%" } }} />
            </span>
          </PressLink>

          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className={`ml-auto inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full px-4 text-[14px] font-semibold sm:ml-0 min-[900px]:hidden ${
              open ? "bg-white/10 text-surface" : "bg-stone text-ink"
            }`}
          >
            {open ? "Close" : "Menu"}
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <motion.path initial={false} animate={{ d: open ? "M5 5L15 15" : "M3 7.5L17 7.5" }} transition={t} />
              <motion.path initial={false} animate={{ d: open ? "M15 5L5 15" : "M3 12.5L17 12.5" }} transition={t} />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  );
}

/**
 * A label whose letters roll up and are replaced from below, one after another, on hover or focus.
 * Memoised: when the current section changes, only the links re-render, not every letter.
 */
const Roll = memo(function Roll({ text, still }: { text: string; still: boolean }) {
  if (still) return <span className="relative">{text}</span>;
  return (
    <span className="relative">
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden="true" variants={stagger} className="inline-flex">
        {[...text].map((ch, i) => (
          <span key={i} className="relative inline-block overflow-hidden leading-[1.25]">
            <motion.span variants={letterOut} className="inline-block">
              {ch === " " ? " " : ch}
            </motion.span>
            <motion.span variants={letterIn} className="absolute inset-x-0 top-0 inline-block">
              {ch === " " ? " " : ch}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </span>
  );
});

function Arrow({ className = "", variants }: { className?: string; variants: Variants }) {
  return (
    <motion.svg variants={variants} transition={ROLL} viewBox="0 0 16 16" className={`size-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </motion.svg>
  );
}
