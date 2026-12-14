"use client";

import { createContext, useContext, useEffect, useRef, useState, type PointerEvent } from "react";

export const MotionPaused = createContext(false);
export const useMotionPaused = () => useContext(MotionPaused);

// Keep the system preference authoritative and remember a manual pause across navigation.
export function useMotionSetting() {
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    try {
      setPaused(sessionStorage.getItem("em-pause") === "yes");
    } catch {
      /* local files can disable storage */
    }
    return () => query.removeEventListener("change", sync);
  }, []);
  function toggle() {
    setPaused(!paused);
    try {
      sessionStorage.setItem("em-pause", paused ? "no" : "yes");
    } catch {
      /* current page only */
    }
  }
  return { paused: reduced || paused, reduced, toggle };
}

// The same animation clock pauses offscreen, in another tab or under user control.
export function useStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [onStage, setOnStage] = useState(false);
  const paused = useMotionPaused();
  useEffect(() => {
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window)) return;
    let visible = false;
    const sync = () => setOnStage(visible && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        const targetHeight = Math.min(entry.boundingClientRect.height, window.innerHeight);
        visible = entry.isIntersecting && entry.intersectionRect.height >= targetHeight * 0.45;
        sync();
      },
      { threshold: [0, 0.2, 0.3, 0.45, 0.5, 0.7, 0.9] },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return { ref, onStage: onStage && !paused };
}

// Move the photo and foreground at different depths without rerendering on pointer moves.
export function useLens() {
  const paused = useMotionPaused();
  const request = useRef(0);
  const cancel = () => cancelAnimationFrame(request.current);
  useEffect(() => cancel, []);
  return {
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (paused || event.pointerType !== "mouse") return;
      const { currentTarget: el, clientX, clientY } = event;
      cancel();
      request.current = requestAnimationFrame(() => {
        const bounds = el.getBoundingClientRect();
        const offset = (n: number) => Math.max(-1, Math.min(1, 2 * n - 1)).toFixed(3);
        el.style.setProperty("--em-pan", offset((clientX - bounds.left) / bounds.width));
        el.style.setProperty("--em-rise", offset((clientY - bounds.top) / bounds.height));
      });
    },
    onPointerLeave(event: PointerEvent<HTMLElement>) {
      cancel();
      event.currentTarget.style.removeProperty("--em-pan");
      event.currentTarget.style.removeProperty("--em-rise");
    },
  };
}
