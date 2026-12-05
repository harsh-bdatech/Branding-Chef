"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useReducedMotion, EASE } from "@/lib/motion";
import { speed } from "@/content/copy";
import { Reveal } from "@/components/motion/Reveal";

const RESULT = [0.34, 0.88, 0.22];

/**
 * Beat 4, speed to test. Three versions go out; as the band comes into view their response bars
 * fill together, then the winner rises, outlined in orange, with its badge. One idea, shown in
 * one short sequence (about 1.4s, once).
 */
export function Speed() {
  const reduce = useReducedMotion();

  return (
    <section id="speed" aria-labelledby="speed-title" className="bg-ink px-5 py-20 text-surface md:px-10 md:py-32">
      <div className="mx-auto grid max-w-[1360px] items-center gap-12 min-[900px]:grid-cols-12 min-[900px]:gap-6">
        <Reveal className="min-[900px]:col-span-5">
          <h2 id="speed-title" className="display text-h2 text-balance">
            {speed.title}
          </h2>
          <p className="mt-6 max-w-[46ch] text-lede text-night-muted">{speed.body}</p>
        </Reveal>
        <motion.div
          initial="rest"
          whileInView="shown"
          viewport={{ once: true, amount: 0.5 }}
          className="flex h-[340px] items-end justify-center gap-4 md:h-[420px] min-[900px]:col-span-6 min-[900px]:col-start-7"
          aria-hidden="true"
        >
          {speed.versions.map((v, i) => {
            const win = i === 1;
            return (
              <motion.div
                key={v}
                variants={{ rest: { y: 0 }, shown: win && !reduce ? { y: -32 } : { y: 0 } }}
                transition={{ duration: 0.6, delay: 0.7, ease: EASE }}
                className="relative w-[28%] max-w-[150px]"
              >
                {win && (
                  <motion.span
                    variants={{ rest: reduce ? { opacity: 1 } : { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0 } }}
                    transition={{ duration: 0.4, delay: 1.0, ease: EASE }}
                    className="absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-3 py-1.5 text-[12px] font-semibold text-ink"
                  >
                    {speed.winner}
                  </motion.span>
                )}
                <div
                  className={`relative flex aspect-[9/16] items-end overflow-hidden rounded-[12px] p-3.5 text-[13px] font-semibold ${
                    win ? "text-surface outline-3 outline-offset-4 outline-accent" : "bg-white/[0.08] text-surface/80"
                  }`}
                >
                  {win && (
                    <>
                      <Image src="/media/sample-a.webp" alt="" fill sizes="150px" className="scale-125 object-cover object-[40%_25%]" />
                      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(transparent,rgb(15_16_18/0.85))]" />
                    </>
                  )}
                  <span className="absolute inset-x-3.5 bottom-10 h-1 overflow-hidden rounded-full bg-white/15">
                    <motion.span
                      className={`block h-full origin-left rounded-full ${win ? "bg-accent" : "bg-white/45"}`}
                      style={{ width: `${RESULT[i] * 100}%` }}
                      variants={{ rest: { scaleX: reduce ? 1 : 0 }, shown: { scaleX: 1 } }}
                      transition={{ duration: 0.7, ease: EASE }}
                    />
                  </span>
                  <span className="relative">{v}</span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
