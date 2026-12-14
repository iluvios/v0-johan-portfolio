import { EnergyImages } from "../image";
import { useContext, useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import type { SceneControls } from "./engine";
import { makeScore } from "./score";

export const scenes = ["start", "advertising", "websites", "ai-replies", "follow-up", "tracking", "team"];
const last = scenes.length - 1;
const clamp = (n: number) => Math.max(0, Math.min(last, n));

export function useTour(paused: boolean, reduced: boolean, dialogOpen: boolean) {
  const modelURL = "/brand/energy/cinema/models.wasm";
  const library = useContext(EnergyImages)[modelURL] ?? modelURL;
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<SceneControls | null>(null);
  const sound = useRef<ReturnType<typeof makeScore> | null>(null);
  const [audible, setAudible] = useState(false);
  const [hasSound, setHasSound] = useState(true);
  const [live, setLive] = useState(false);
  // A returning visitor who already paused gets the lightweight stills.
  // Pausing mid-tour holds the current WebGL frame instead of swapping art.
  const useStills = paused && !live;
  const [active, setActive] = useState(0);
  const index = useRef(0);
  const progress = useRef(0);
  const settings = useRef({ paused, dialogOpen });

  useEffect(() => {
    settings.current = { paused, dialogOpen };
    engine.current?.setMotion(paused, dialogOpen);
  }, [paused, dialogOpen]);

  useEffect(() => {
    const surface = canvas.current!;
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (
      useStills ||
      reduced ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      network?.saveData ||
      typeof WebAssembly === "undefined" ||
      typeof ResizeObserver === "undefined"
    ) {
      setLive(false);
      return;
    }
    const abort = new AbortController();
    const { signal } = abort;

    function fallback(error: unknown) {
      if (signal.aborted) return;
      console.warn("Energy Media is using the stills.", error);
      engine.current?.dispose();
      engine.current = null;
      setLive(false);
    }
    async function load() {
      const gl = surface.getContext("webgl2", {
        alpha: false,
        antialias: false,
        stencil: false,
        powerPreference: "default",
      });
      if (!gl) return;
      const [bytes, { openModels }, { startScene }] = await Promise.all([
        fetch(library, { signal }).then((response) => {
          if (!response.ok) throw new Error("Unable to load the Energy Media models.");
          return response.arrayBuffer();
        }),
        import("./models"),
        import("./engine"),
      ]);
      if (signal.aborted) return;
      const make = await openModels(bytes);
      if (signal.aborted) return;
      const view = startScene(surface, gl, make, fallback, () => setLive(true));
      engine.current = view;
      view.scroll(progress.current, true);
      view.setMotion(settings.current.paused, settings.current.dialogOpen);
    }
    // Defer GPU creation until the server-rendered first screen has painted.
    const tick = requestAnimationFrame(() => {
      void load().catch(fallback);
    });
    return () => {
      abort.abort();
      cancelAnimationFrame(tick);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [reduced, library, useStills]);

  useEffect(() => {
    setHasSound(typeof AudioContext !== "undefined");
    return () => {
      sound.current?.close();
      sound.current = null;
    };
  }, []);

  function toggleSound() {
    if (sound.current) {
      sound.current.close();
      sound.current = null;
      setAudible(false);
    } else {
      try {
        sound.current = makeScore();
        sound.current.cue(index.current);
        setAudible(true);
      } catch {
        setHasSound(false);
      }
    }
  }

  function goTo(destination: number) {
    const next = clamp(destination);
    const far = Math.abs(next - index.current) > 1;
    const section = document.getElementById(scenes[next]);
    if (!section) return;
    section.scrollIntoView({
      behavior: settings.current.paused || far ? "instant" : "smooth",
      block: "start",
    });
  }
  useEffect(() => {
    const holder = root.current!;
    const sections = Array.from(holder.querySelectorAll<HTMLElement>(".emf-shot"));
    const captions = sections.map((el) => el.querySelector<HTMLElement>(".emf-line")!);
    let height = 0;
    let request = 0;
    function render() {
      request = 0;
      if (!height) return;
      const offset = clamp(-sections[0].getBoundingClientRect().top / height);
      const chapter = Math.round(offset);
      const cut = Math.abs(offset - progress.current) > 0.86;
      const position = settings.current.paused ? chapter : offset;
      progress.current = offset;
      if (index.current !== chapter) {
        sound.current?.cue(chapter);
        index.current = chapter;
        setActive(chapter);
      }
      engine.current?.scroll(position, cut);
      holder.style.setProperty("--progress", String(position / last));
      captions.forEach((copy, i) => {
        const shift = i - position;
        const visibility = Math.max(0, Math.min(1, (0.507 - Math.abs(shift)) * 2.85));
        copy.style.opacity = String(visibility);
        copy.style.pointerEvents = visibility > 0.9 ? "auto" : "none";
        copy.style.transform = visibility === 1 ? "none" : "translateY(" + shift * 63 + "px)";
        copy.style.filter = visibility === 1 ? "none" : "blur(" + (1 - visibility) * 6 + "px)";
      });
    }
    function scrolled() {
      if (!request) request = requestAnimationFrame(render);
    }
    function resize() {
      height = sections[0].getBoundingClientRect().height;
      scrolled();
    }
    function key(event: globalThis.KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        settings.current.dialogOpen
      )
        return;
      const k = event.key;
      if (k === " " && (event.target as HTMLElement).closest("button,a")) return;
      const step =
        k === "ArrowDown" || k === "PageDown" || (k === " " && !event.shiftKey)
          ? 1
          : k === "ArrowUp" || k === "PageUp" || k === " "
            ? -1
            : 0;
      if (!step && k !== "Home" && k !== "End") return;
      event.preventDefault();
      if (!event.repeat) goTo(step ? index.current + step : k === "Home" ? 0 : last);
    }
    // Treat one wheel notch or trackpad flick as one chapter, even on tall
    // displays where the native half-page snap threshold would undo it.
    // Touch scrolling, browser zoom and the dialog's scroll stay native.
    let distance = 0,
      lastTick = 0,
      lastStep = -Infinity,
      direction = 0;
    function wheel(e: WheelEvent) {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        e.defaultPrevented ||
        !e.cancelable ||
        settings.current.dialogOpen ||
        !e.deltaY ||
        Math.abs(e.deltaY) < Math.abs(e.deltaX)
      )
        return;
      const now = e.timeStamp,
        sign = Math.sign(e.deltaY);
      const delta = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaMode === 2 ? e.deltaY * height : e.deltaY;
      const quiet = now - lastTick > 144 || sign !== direction;
      if (quiet) distance = 0;
      if (
        ((index.current === last && sign > 0) || (index.current === 0 && sign < 0)) &&
        now - lastStep > 490
      )
        return;
      e.preventDefault();
      lastTick = now;
      direction = sign;
      if (now - lastStep < 490 || (!quiet && now - lastStep < 930)) return;
      distance += delta;
      if (Math.abs(distance) < 29) return;
      lastStep = now;
      distance = 0;
      goTo(index.current + sign);
    }
    holder.addEventListener("wheel", wheel, { passive: false });
    holder.dataset.touring = "";
    window.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", key);
    resize();
    return () => {
      cancelAnimationFrame(request);
      holder.removeEventListener("wheel", wheel);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", key);
      delete holder.dataset.touring;
    };
  }, []);

  const gesture = useRef({ x: 0, y: 0, path: 0, id: -1 });
  const modelEvents = {
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (e.button !== 0 || !e.isPrimary) return;
      e.currentTarget.dataset.discovered = "";
      gesture.current = { x: e.clientX, y: e.clientY, path: 0, id: e.pointerId };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: PointerEvent<HTMLButtonElement>) {
      const g = gesture.current;
      if (g.id !== e.pointerId) return;
      const dx = e.clientX - g.x,
        dy = e.clientY - g.y;
      g.path += Math.hypot(dx, dy);
      const scale = 5.4 / e.currentTarget.clientWidth;
      if (g.path > 4) engine.current?.rotate(scale * dx, scale * dy * 0.67);
      g.x = e.clientX;
      g.y = e.clientY;
    },
    onLostPointerCapture() {
      gesture.current.id = -1;
      engine.current?.release();
    },
    onClick(e: React.MouseEvent<HTMLButtonElement>) {
      if (gesture.current.path > 4 && e.detail !== 0) return;
      engine.current?.tap();
      sound.current?.cue(index.current, true);
    },
    onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      engine.current?.rotate(e.key === "ArrowRight" ? 0.39 : -0.39, 0);
      engine.current?.release();
    },
  };
  return { root, canvas, live, goTo, active, hasSound, audible, toggleSound, modelEvents };
}
