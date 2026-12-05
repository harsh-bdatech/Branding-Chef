"use client";

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { useReducedMotion, EASE } from "@/lib/motion";

/** Light tone brightens an accent or dark button; dark tone shades a light one. */
const SHADE = { light: "bg-white/20", dark: "bg-ink/[0.08]" } as const;

/** Hover eases in over 200ms; a press answers in 100ms (PRINCIPLES §6.6: no ease-in on presses). */
const body: Variants = {
  rest: { scale: 1, transition: { duration: 0.2, ease: EASE } },
  hover: { scale: 1.02, transition: { duration: 0.2, ease: EASE } },
  tap: { scale: 0.98, transition: { duration: 0.1, ease: EASE } },
};
const still: Variants = { rest: { scale: 1 }, hover: { scale: 1 }, tap: { scale: 1 } };
const shade: Variants = { rest: { opacity: 0 }, hover: { opacity: 1 }, tap: { opacity: 1 } };

type Props = { tone?: keyof typeof SHADE; children: ReactNode; className?: string };

function Inner({ tone = "light", children }: Pick<Props, "tone" | "children">) {
  return (
    <>
      <motion.span
        aria-hidden="true"
        variants={shade}
        transition={{ duration: 0.2, ease: EASE }}
        className={`pointer-events-none absolute inset-0 rounded-[inherit] ${SHADE[tone]}`}
      />
      <span className="relative inline-flex items-center justify-center gap-[inherit]">{children}</span>
    </>
  );
}

/**
 * Hover and press feedback for links and buttons, driven by Motion rather than CSS transitions:
 * a slight lift in scale and a shade that fades in, on the site's one ease-out curve. Motion only reacts to real mouse hover, so
 * touch screens get the press alone. Reduced motion keeps the shade and drops the scale.
 */
export const PressLink = forwardRef<HTMLAnchorElement, Props & Omit<ComponentPropsWithoutRef<"a">, keyof Props | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart">>(
  function PressLink({ tone, children, className = "", ...rest }, ref) {
    const reduce = useReducedMotion();
    return (
      <motion.a
        ref={ref}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        variants={reduce ? still : body}
        className={`relative overflow-hidden ${className}`}
        {...rest}
      >
        <Inner tone={tone}>{children}</Inner>
      </motion.a>
    );
  },
);

export const PressButton = forwardRef<HTMLButtonElement, Props & Omit<ComponentPropsWithoutRef<"button">, keyof Props | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart">>(
  function PressButton({ tone, children, className = "", ...rest }, ref) {
    const reduce = useReducedMotion();
    return (
      <motion.button
        ref={ref}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        variants={reduce ? still : body}
        className={`relative overflow-hidden ${className}`}
        {...rest}
      >
        <Inner tone={tone}>{children}</Inner>
      </motion.button>
    );
  },
);
