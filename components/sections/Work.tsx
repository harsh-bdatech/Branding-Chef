"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/motion";
import { VIMEO } from "@/lib/site";
import { work } from "@/content/copy";
import { Player } from "@/components/ui/Player";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Straight after the story, the proof of craft: one real video, large. It settles from 0.92 to
 * full size as you scroll it into view (your own scroll), staging it as the first payoff.
 * Poster first; Vimeo loads only on play.
 */
export function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  return (
    <section id="work" aria-labelledby="work-title" className="mx-auto max-w-[1360px] px-5 pb-20 md:px-10 md:pb-32">
      <Reveal>
        <h2 id="work-title" className="display text-h2">
          {work.title}
        </h2>
      </Reveal>
      <div ref={ref} className="mt-10 md:mt-14">
        <motion.div style={reduce ? undefined : { scale }} className="relative aspect-video origin-top overflow-hidden rounded-[20px] bg-ink">
          {/* VERIFY: whether this sample is an AI clone or a real recording. */}
          <Player id={VIMEO.sample} poster="/media/sample-a.webp" label={work.sampleLabel} sizes="(min-width: 1400px) 1360px, 100vw" large />
        </motion.div>
      </div>
    </section>
  );
}
