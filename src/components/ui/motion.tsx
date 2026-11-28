"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function SilkPageEnter({
  children,
  routeKey,
  className,
}: {
  children: ReactNode;
  routeKey: string;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      key={routeKey}
      initial={
        reduce
          ? { opacity: 0.96 }
          : { opacity: 0, transform: "translateY(4px)" }
      }
      animate={{ opacity: 1, transform: "translateY(0px)" }}
      transition={{ duration: 0.18, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedProgressBar({
  percent,
  className,
}: {
  percent: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent)) / 100;

  return (
    <div
      className={cn(
        "h-2 w-full rounded-full bg-surface-muted overflow-hidden",
        className
      )}
      role="progressbar"
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        initial={false}
        animate={{ transform: `scaleX(${clamped})` }}
        transition={
          reduce
            ? { duration: 0.01 }
            : { duration: 0.28, ease: EASE_OUT }
        }
        style={{ transformOrigin: "left center" }}
        className="h-full w-full rounded-full bg-primary"
      />
    </div>
  );
}

export function ActiveTabPill({ layoutId }: { layoutId: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.span
      layoutId={layoutId}
      transition={
        reduce
          ? { duration: 0.01 }
          : { type: "spring", duration: 0.28, bounce: 0.12 }
      }
      className="absolute inset-0 rounded-lg bg-primary shadow-xs -z-10"
    />
  );
}
