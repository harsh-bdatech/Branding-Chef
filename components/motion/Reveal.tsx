"use client";

import type { ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { EASE } from "@/lib/motion";

/**
 * The one entrance on the site: content rises 16px and fades in once, as it comes into view.
 * Purpose: soften the cut between sections and let the lead element arrive first.
 * Server HTML carries the hidden state inline, so globals.css shows every `[data-reveal]` at
 * once without JS or with reduced motion.
 */

const VIEW = { once: true, margin: "0px 0px -12% 0px" } as const;
const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const TAGS = { div: motion.div, ul: motion.ul, ol: motion.ol, li: motion.li, p: motion.p } as const;
type Tag = keyof typeof TAGS;

type Props = { as?: Tag; className?: string; children: ReactNode; delay?: number; id?: string; "aria-label"?: string };

/** One element that reveals on its own. */
export function Reveal({ as = "div", className, children, delay = 0, ...rest }: Props) {
  const C = TAGS[as];
  return (
    <C
      data-reveal
      initial="hidden"
      whileInView="shown"
      viewport={VIEW}
      variants={{ hidden: item.hidden, shown: { ...(item.shown as object), transition: { duration: 0.6, ease: EASE, delay } } }}
      className={className}
      {...rest}
    >
      {children}
    </C>
  );
}

/** A group whose `RevealItem` children arrive one after another, lead first. */
export function RevealGroup({ as = "div", className, children, stagger = 0.07, ...rest }: Props & { stagger?: number }) {
  const C = TAGS[as];
  return (
    <C initial="hidden" whileInView="shown" viewport={VIEW} variants={{ hidden: {}, shown: { transition: { staggerChildren: stagger } } }} className={className} {...rest}>
      {children}
    </C>
  );
}

export function RevealItem({ as = "div", className, children }: Omit<Props, "delay">) {
  const C = TAGS[as];
  return (
    <C data-reveal variants={item} className={className}>
      {children}
    </C>
  );
}
