"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { useReducedMotion, EASE } from "@/lib/motion";

/** Poster first; the Vimeo player loads only when asked for. */
export function Player({
  id,
  poster,
  label,
  sizes,
  className = "",
  large = false,
  priority = false,
}: {
  id: string;
  poster: string;
  label: string;
  sizes: string;
  className?: string;
  large?: boolean;
  priority?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const reduce = useReducedMotion();

  if (playing) {
    return (
      <iframe
        src={`https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0&dnt=1`}
        title={label}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        className={`absolute inset-0 size-full ${className}`}
      />
    );
  }

  return (
    <motion.button
      type="button"
      onClick={() => setPlaying(true)}
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      className={`absolute inset-0 size-full cursor-pointer ${className}`}
    >
      <Image src={poster} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      <motion.span
        variants={{ rest: { opacity: 1 }, hover: { opacity: 0.25 }, tap: { opacity: 0.25 } }}
        transition={{ duration: 0.2, ease: EASE }}
        className="absolute inset-0 bg-ink/20"
        aria-hidden="true"
      />
      <span className="absolute inset-0 grid place-items-center">
        <motion.span
          variants={reduce ? undefined : { rest: { scale: 1 }, hover: { scale: 1.03 }, tap: { scale: 0.98 } }}
          transition={{ duration: 0.2, ease: EASE }}
          className={`flex items-center gap-4 whitespace-nowrap rounded-full bg-surface py-2 pl-2 text-ink ${large ? "pr-5 md:pr-7" : "pr-5"}`}
        >
          <span className={`grid place-items-center rounded-full bg-ink text-surface ${large ? "size-11 md:size-16" : "size-11"}`}>
            <svg viewBox="0 0 24 24" className={`ml-0.5 ${large ? "size-4 md:size-6" : "size-4"}`} fill="currentColor" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5z" />
            </svg>
          </span>
          <span className={`font-semibold ${large ? "text-[15px] md:text-lg" : "text-base"}`}>
            <span className="sr-only">Play </span>
            {label}
          </span>
        </motion.span>
      </span>
    </motion.button>
  );
}
