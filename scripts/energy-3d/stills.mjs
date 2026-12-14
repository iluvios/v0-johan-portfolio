// Optional, offline production tool. The only scene renderer is the same Three.js
// code used on /v2. ANGLE provides a WebGL2 context without opening a browser.
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";
import { WebGLRenderer } from "three";
import { openModels } from "../../components/agency/cinema/models.ts";
import { createWorld } from "../../components/agency/cinema/world.ts";

const glHost = createRequire(import.meta.url)(process.env.ENERGY_GL || "node-gles-webgl2");
const output = resolve("public/brand/energy/cinema");
const wasm = await readFile(resolve(output, "models.wasm"));
const models = await openModels(wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength));

// node-gles-webgl2 uses integer framebuffer IDs. Three caches WebGLFramebuffer
// objects in a WeakMap. Keep this adapter outside the browser bundle.
function contextFor(width, height) {
  const native = glHost.createWebGLRenderingContext({
    width,
    height,
    majorVersion: 3,
    minorVersion: 0,
    antialias: false,
    alpha: false,
  });
  const cache = new Map();
  return new Proxy(native, {
    get(target, key) {
      const value = target[key];
      if (typeof value !== "function") return value;
      if (!cache.has(key))
        cache.set(key, (...args) => {
          const result = value.apply(
            target,
            args.map((x) => (x instanceof Number ? x.valueOf() : x)),
          );
          if (key === "createFramebuffer") return Object(result);
          if (key === "getParameter" && args[0] === target.VERSION) return "WebGL 2.0 " + result;
          return result;
        });
      return cache.get(key);
    },
  });
}

// Match <picture> exactly. The landscape negative space keeps the subject
// clear of the navigation on ultrawide displays and landscape phones.
const frames = JSON.parse(await readFile("components/agency/cinema/frames.json", "utf8"));
for (const { width: w, height: h, name: prefix } of frames) {
  const width = w * 2,
    height = h * 2;
  const gl = contextFor(width, height);
  const canvas = {
    width,
    height,
    style: {},
    addEventListener() {},
    removeEventListener() {},
    getContext() {
      return gl;
    },
  };
  const renderer = new WebGLRenderer({ context: gl, canvas, alpha: false });
  let failed = false;
  renderer.debug.onShaderError = (ctx, program, v, f) => {
    failed = true;
    console.error(ctx.getProgramInfoLog(program), ctx.getShaderInfoLog(v), ctx.getShaderInfoLog(f));
  };
  const world = createWorld(renderer, models);
  try {
    const pixels = new Uint8Array(width * height * 4);
    for (const [progress, seconds] of [1, 1.6, 1.26, 1.05, 1.12, 1.02, 1].entries()) {
      world.draw({ width, height, progress, seconds, phase: 0, x: 0, y: 0, spin: 0, tilt: 0 });
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      if (failed || gl.getError() !== gl.NO_ERROR) throw Error("Scene rendering failed.");
      const file = prefix + "-" + progress + ".webp";
      const info = await sharp(pixels, { raw: { width, height, channels: 4 } })
        .flip()
        .removeAlpha()
        .resize(w, h)
        .webp({ quality: 86, effort: 5 })
        .toFile(resolve(output, file));
      console.log(file, info.size, "bytes");
    }
  } finally {
    world.dispose();
    renderer.dispose();
    gl.destroy?.();
  }
}
