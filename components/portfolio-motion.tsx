"use client";

import type { ReactNode } from "react";
import {
  LazyMotion,
  domAnimation,
  MotionConfig,
  useReducedMotion,
  useScroll,
} from "motion/react";
import * as m from "motion/react-m";

export function PortfolioMotion({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig
        reducedMotion="user"
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <m.div
      className={className}
      initial={{ y: 0 }}
      whileInView={reduce ? {} : { y: [20, 0] }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay }}
    >
      {children}
    </m.div>
  );
}


export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <m.div
      aria-hidden="true"
      className="reading-progress"
      style={{ scaleX: scrollYProgress, originX: 0 }}
    />
  );
}
