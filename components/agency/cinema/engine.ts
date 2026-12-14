import { WebGLRenderer } from "three";
import type { ModelFactory } from "./models";
import { createWorld, type Frame } from "./world";

// Render at most one frame per refresh. Frame cost controls the resolution
// independently of the CSS viewport. A paused or hidden scene has no idle loop.
export function startScene(
  canvas: HTMLCanvasElement,
  gl: WebGL2RenderingContext,
  make: ModelFactory,
  failed: (error: unknown) => void,
  firstFrame: () => void,
) {
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: false });
  let shaderFailure = false;
  renderer.debug.onShaderError = (context, program, vertex, fragment) => {
    shaderFailure = true;
    console.error(
      "Energy Media shader",
      context.getProgramInfoLog(program),
      context.getShaderInfoLog(vertex),
      context.getShaderInfoLog(fragment),
    );
  };
  const scene = createWorld(renderer, make);
  const frame: Frame = {
    width: 0,
    height: 0,
    progress: 0,
    seconds: 1,
    phase: 0,
    x: 0,
    y: 0,
    spin: 0,
    tilt: 0,
  };
  const target = { progress: 0, x: 0, y: 0, spin: 0, tilt: 0 };
  let request = 0,
    previous = 0,
    stopped = false,
    paused = false,
    hidden = false,
    first = true;
  let motionStart = -1,
    released = 0,
    quality = 1,
    sample = 0,
    budget = 0;
  const compact = matchMedia("(pointer:coarse)").matches;
  const pixelLimit = compact ? 1000000 : 2110000;
  const maxTexture = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), 4096);

  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(
      maxTexture / Math.max(w, h),
      Math.sqrt((pixelLimit * quality) / (w * h)),
      devicePixelRatio * (compact ? 1 : 1.1),
    );
    frame.width = Math.max(1, Math.round(w * dpr));
    frame.height = Math.max(1, Math.round(h * dpr));
    schedule();
  }
  function schedule() {
    if (!request && !stopped && !hidden && !document.hidden) request = requestAnimationFrame(render);
  }
  function fitDevice(elapsed: number) {
    if (first || elapsed > 0.18 || elapsed <= 0) return;
    sample++;
    budget += elapsed;
    if (sample < 44) return;
    const cost = budget / sample;
    sample = budget = 0;
    // Only degrade when sustained frame times miss 30fps.
    const scale =
      cost > 0.035 ? Math.max(0.37, quality * 0.71) : cost < 0.019 ? Math.min(1, quality * 1.085) : quality;
    if (scale !== quality) {
      quality = scale;
      resize();
    }
  }
  function render(now: number) {
    request = 0;
    if (stopped || document.hidden || hidden) return;
    const delta = previous ? (now - previous) / 1000 : 0;
    previous = now;
    const dt = Math.min(delta, 0.065);
    const ease = (rate: number) => (paused ? 1 : 1 - Math.exp(-dt * rate));
    if (!paused) {
      fitDevice(delta);
      frame.seconds += dt;
      if (released > 0 && frame.seconds > released) {
        target.spin += (Math.round(target.spin / (2 * Math.PI)) * 2 * Math.PI - target.spin) * ease(3.1);
        target.tilt *= 1 - ease(3.1);
      }
    }
    const distance = target.progress - frame.progress;
    frame.progress +=
      distance * (Math.abs(distance) > 0.94 || first || Math.abs(distance) < 0.0005 ? 1 : ease(17));
    frame.x += (target.x - frame.x) * ease(5);
    frame.y += (target.y - frame.y) * ease(5);
    frame.spin += (target.spin - frame.spin) * ease(16);
    frame.tilt += (target.tilt - frame.tilt) * ease(12);
    frame.phase = motionStart < 0 ? 0 : Math.min(1, (frame.seconds - motionStart) / 1.05);
    if (frame.phase >= 1) {
      motionStart = -1;
      frame.phase = 0;
    }
    try {
      if (!frame.width || !frame.height) return;
      scene.draw(frame);
      if (shaderFailure) throw new Error("Could not link a scene material.");
      if (first) {
        first = false;
        firstFrame();
      }
    } catch (error) {
      stopped = true;
      failed(error);
      return;
    }
    if (!paused) schedule();
  }
  function visibility() {
    previous = 0;
    if (!document.hidden) schedule();
  }
  function pointer(event: PointerEvent) {
    if (paused || event.pointerType !== "mouse" || event.buttons) return;
    target.x = (event.clientX / window.innerWidth) * 2 - 1;
    target.y = (event.clientY / window.innerHeight) * 2 - 1;
  }
  function leave() {
    target.x = target.y = 0;
  }
  function lost(event: Event) {
    event.preventDefault();
    stopped = true;
    failed(new Error("Lost the WebGL context."));
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pointermove", pointer, { passive: true });
  document.addEventListener("pointerleave", leave);

  return {
    scroll(progress: number, instant: boolean) {
      if (Math.round(progress) !== Math.round(target.progress)) {
        target.tilt = target.spin = frame.spin = frame.tilt = 0;
        released = 0;
        motionStart = -1;
      }
      target.progress = progress;
      if (instant || paused) frame.progress = progress;
      schedule();
    },
    setMotion(frozen: boolean, occluded: boolean) {
      paused = frozen;
      hidden = occluded;
      if (paused) {
        target.progress = Math.round(target.progress);
        target.x = target.y = target.spin = target.tilt = 0;
        motionStart = -1;
      }
      previous = 0;
      schedule();
    },
    rotate(dx: number, dy: number) {
      released = 0;
      target.spin += dx;
      target.tilt = Math.max(-1.13, Math.min(1.13, target.tilt + dy));
      schedule();
    },
    release() {
      released = frame.seconds + 0.88;
    },
    tap() {
      if (!paused) motionStart = frame.seconds;
    },
    dispose() {
      stopped = true;
      cancelAnimationFrame(request);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("pointerleave", leave);
      scene.dispose();
      renderer.dispose();
    },
  };
}
export type SceneControls = ReturnType<typeof startScene>;
