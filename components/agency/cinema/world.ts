import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import type { ModelFactory } from "./models";
import { propVertex, propFragment } from "./surfaces";
import { screenVertex, seaFragment } from "./sea";
import {
  strandVertex,
  strandFragment,
  mistVertex,
  mistFragment,
  blurFragment,
  gradeFragment,
  wakeVertex,
  wakeFragment,
} from "./light";

const spacing = 18;
const eyes = [2.88, 4.36, 3.34, 2.55, 5.18, 3.53, 2.86];
const heights = [2.29, 2.34, 2.04, 2.16, 2.32, 2.22, 2.11];
const scales = [1.04, 1.08, 1, 0.99, 1.02, 1, 1];
const colours = [
  [0.013, 0.681, 0.574],
  [0.186, 0.431, 0.963],
  [0.03, 0.77, 0.769],
  [0.159, 0.58, 1],
  [0.13, 0.49, 0.94],
  [0.014, 0.801, 0.65],
  [0.03, 0.63, 0.88],
].map((c) => new Vector3(...c));

const { sin, cos, abs, min, max, PI } = Math;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(start: number, end: number, x: number) {
  const y = max(0, min(1, (x - start) / (end - start)));
  return y * y * (3 - 2 * y);
}

// Each object has its own silhouette, posture and idle movement.
function turn(scene: number, t: number, press: number) {
  switch (scene) {
    case 0:
      return [
        0.08 + 0.13 * cos(t),
        -0.48 + 0.23 * sin(t * 0.9),
        0.138 + 0.083 * cos(t * 0.75) - 0.09 * press,
      ];
    case 1:
      return [
        -0.29 + 0.069 * cos(t),
        0.98 + 0.16 * sin(0.77 * t),
        0.104 + 0.094 * cos(t * 0.76) + 0.103 * press,
      ];
    case 2:
      return [0.023 + 0.052 * sin(0.8 * t), -0.32 + 0.21 * sin(t * 0.67), -0.034 + 0.04 * cos(0.64 * t)];
    case 3:
      return [0.056 * cos(0.61 * t), -0.093 + 0.083 * cos(t * 0.58), 0.036 * sin(t * 0.73)];
    case 4:
      return [0.045 * cos(0.61 * t), 0.06 * sin(t * 0.58), 0.041 * sin(t * 0.77)];
    case 5:
      return [-0.07 + 0.084 * cos(0.57 * t), -0.3 + 0.193 * sin(t * 0.76), 0.123 + 0.077 * cos(t * 0.81)];
    default:
      return [0.035 + 0.121 * cos(t * 0.83), -0.14 + 0.223 * sin(0.86 * t), 0.079 + 0.066 * cos(0.74 * t)];
  }
}

function strandGeometry(trails = false) {
  const vertices = [],
    indices = [];
  const count = trails ? 96 : 512;
  for (const lane of trails ? [-1, 1] : [0]) {
    for (let k = 0; k <= count; k++) {
      const t = trails ? k / count : 3.8 * (k / count - 0.5);
      const i = vertices.length / 3;
      vertices.push(t, -1, lane, t, 1, lane);
      if (k > 0) indices.push(i - 2, i - 1, i, i, i - 1, i + 1);
    }
  }
  const strip = new BufferGeometry();
  strip.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  return strip.setIndex(indices);
}

function spray() {
  // Seeded distribution across the *entire* camera path, never regenerated on a resize.
  let state = 16972;
  const rand = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
  const xyz = [],
    seeds = [];
  for (let i = 0; i < 2380; ++i) {
    const x = 21 * (rand() - 0.5),
      y = rand() * 8.6 + 0.28,
      z = 11 - 145 * rand();
    const size = 0.016 + 0.137 * rand() ** 3.3;
    if (abs(x) < 1.9 && y < 4.25 && size > 0.048) continue;
    xyz.push(x, y, z);
    seeds.push(rand() * 50, size, rand());
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(xyz), 3));
  g.setAttribute("seed", new BufferAttribute(new Float32Array(seeds), 3));
  return g;
}

export interface Frame {
  width: number;
  height: number;
  progress: number;
  seconds: number;
  phase: number;
  x: number;
  y: number;
  spin: number;
  tilt: number;
}

export function createWorld(renderer: WebGLRenderer, makeProp: ModelFactory) {
  const camera = new PerspectiveCamera(34, 1, 0.09, 45);
  const time = { value: 0 },
    travel = { value: 0 },
    press = { value: 0 },
    pixels = { value: 0 },
    mirror = { value: 1 };
  const world = new Scene();
  const rig = new Group();
  world.add(rig);
  const strip = strandGeometry();
  const props = heights.map((_, i) => {
    const { geometry, joints, pose } = makeProp(i);
    const fade = { value: 1 };
    const common = { time, press, fade, chapter: { value: i } };
    const shell = new ShaderMaterial({
      uniforms: { ...common, mirror, bones: { value: joints } },
      vertexShader: propVertex,
      fragmentShader: propFragment,
      transparent: true,
      side: DoubleSide,
      forceSinglePass: true,
    });
    const actor = new Mesh(geometry, shell);
    const swivel = new Group();
    swivel.add(actor);
    actor.frustumCulled = false;
    const light = new ShaderMaterial({
      uniforms: { ...common, travel },
      transparent: true,
      blending: AdditiveBlending,
      vertexShader: strandVertex,
      fragmentShader: strandFragment,
      depthWrite: false,
      side: DoubleSide,
      forceSinglePass: true,
    });
    const orbit = new Mesh(strip, light);
    orbit.frustumCulled = false;
    orbit.renderOrder = 2;
    orbit.position.z = -i * spacing;
    rig.add(swivel, orbit);
    return { actor, swivel, pose, fade, orbit };
  });

  const plane = props[4];
  const trails = new Mesh(
    strandGeometry(true),
    new ShaderMaterial({
      vertexShader: wakeVertex,
      fragmentShader: wakeFragment,
      uniforms: { time, fade: plane.fade, bones: plane.actor.material.uniforms.bones },
      depthWrite: false,
      transparent: true,
      blending: AdditiveBlending,
      side: DoubleSide,
      forceSinglePass: true,
    }),
  );
  trails.frustumCulled = false;
  trails.renderOrder = 2;
  plane.actor.add(trails);

  const origin = { value: 0 };
  const mistMaterial = new ShaderMaterial({
    vertexShader: mistVertex,
    fragmentShader: mistFragment,
    uniforms: { time, origin, press, pixels },
    depthWrite: false,
    transparent: true,
  });
  const drops = new Points(spray(), mistMaterial);
  drops.frustumCulled = false;
  drops.renderOrder = 3;
  world.add(drops);

  const water = new WebGLRenderTarget(1, 1);
  const beauty = new WebGLRenderTarget(1, 1, { samples: 2 });
  const filters = [2, 4, 8, 16].map(() => new WebGLRenderTarget(1, 1, { depthBuffer: false }));
  const ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const base = { vertexShader: screenVertex, depthWrite: false, depthTest: false, blending: NoBlending };
  const phase = { value: 0 },
    aura = { value: colours[0].clone() };
  const sea = new ShaderMaterial({
    ...base,
    fragmentShader: seaFragment,
    uniforms: {
      time,
      press,
      phase,
      origin,
      aura,
      eye: { value: camera.position },
      viewToWorld: { value: camera.matrixWorld },
      inverseLens: { value: camera.projectionMatrixInverse },
      reflection: { value: water.texture },
    },
  });
  const blur = new ShaderMaterial({
    ...base,
    fragmentShader: blurFragment,
    uniforms: {
      image: { value: beauty.texture },
      offset: { value: new Vector2() },
      threshold: { value: 1 },
    },
  });
  const grade = new ShaderMaterial({
    ...base,
    fragmentShader: gradeFragment,
    uniforms: {
      time,
      travel,
      image: { value: beauty.texture },
      bloom: { value: filters[1].texture },
      haze: { value: filters[3].texture },
    },
  });
  const screen = new Mesh(new PlaneGeometry(2, 2), sea);
  screen.frustumCulled = false;
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 0);

  function resize(w: number, h: number) {
    renderer.setSize(w, h, false);
    beauty.setSize(w, h);
    water.setSize(Math.ceil(w * 0.42), Math.ceil(h * 0.42));
    filters.forEach((target, i) => {
      const ratio = 2 ** (i + 1);
      target.setSize(Math.ceil(w / ratio), Math.ceil(h / ratio));
    });
  }

  function draw(frame: Frame) {
    const { width, height, progress, seconds: t, x, y, spin, tilt } = frame;
    if (width !== beauty.width || height !== beauty.height) resize(width, height);
    const aspect = width / height;
    const mobile = 1 - ease(0.948, 1.416, aspect);
    const i = min(props.length - 2, Math.floor(progress));
    const f = ease(0, 1, progress - i);
    const flying = sin(PI * f);
    const centre = -(i + f) * spacing;
    const heading = i % 2 ? -1 : 1;
    const kick = sin(PI * frame.phase) ** 2;
    time.value = t;
    phase.value = frame.phase;
    travel.value = flying;
    press.value = kick;
    origin.value = centre;
    aura.value.lerpVectors(colours[i], colours[i + 1], f);

    // An off-axis frustum keeps the subject clear of the copy on tall screens.
    const target = lerp(heights[i], heights[i + 1], f);
    const horizon = lerp(eyes[i], eyes[i + 1], f);
    const span = max(6.45 + 0.86 * mobile, 5.62 / aspect);
    const distance = 10.55 + 0.112 * cos(t * 0.51) + 0.174 * kick;
    const strafe = 3.72 * heading * flying + 0.65 * x + 0.126 * sin(t * 0.341);
    camera.position.set(strafe, horizon + 0.49 * y + flying * 1.15, centre + distance);
    camera.lookAt(0.145 * x + flying * 0.52 * heading, target - 0.03 + 0.102 * y + 0.3 * flying, centre);
    camera.rotateZ(0.014 * x + 0.156 * heading * flying);
    camera.aspect = aspect;
    camera.fov = 2 * Math.atan(span / 21.1) * (180 / PI);
    const ox = lerp(0.052, 0, mobile);
    const oy = lerp(0.079, 0.151, mobile);
    camera.setViewOffset(width, height, -ox * width, oy * height, width, height);
    camera.updateMatrixWorld();
    pixels.value = (height * 10.55) / span;

    props.forEach(({ actor, swivel, fade, orbit, pose }, chapter) => {
      const delta = chapter - i - f;
      const visible = abs(delta) < 0.91;
      swivel.visible = orbit.visible = visible;
      if (!visible) return;
      const t0 = t + 0.175 * chapter;
      const active = 1 - ease(0.04, 0.46, abs(delta));
      fade.value = 1 - ease(0.23, 0.873, abs(delta));
      const impulse = kick * active;
      pose(t0, impulse, frame.phase * active);
      const [rx, ry, rz] = turn(chapter, t0, impulse);
      actor.rotation.set(rx, ry, rz, "ZYX");
      const zoom = scales[chapter] * (1 + 0.013 * cos(t * 0.653) - 0.074 * impulse);
      actor.scale.setScalar(zoom);
      swivel.position.set(
        0.061 * cos(0.746 * t0),
        heights[chapter] + 0.086 * sin(t0 * 1.21),
        -spacing * chapter,
      );
      swivel.rotation.set(
        (tilt + 0.087 * y) * active,
        (spin + 0.157 * x) * active + 0.52 * flying * heading,
        0,
        "YXZ",
      );
    });

    // Planar mirror pass. The horizon, waves and distortion are a single
    // screen-space pass. All geometry uses the same camera and joint data.
    renderer.setRenderTarget(water);
    renderer.clear();
    rig.scale.y = mirror.value = -1;
    drops.visible = false;
    renderer.render(world, camera);
    renderer.setRenderTarget(beauty);
    renderer.clear();
    screen.material = sea;
    renderer.render(screen, ortho);
    rig.scale.y = mirror.value = 1;
    drops.visible = true;
    renderer.render(world, camera);
    screen.material = blur;
    filters.forEach((target, k) => {
      const input = k ? filters[k - 1] : beauty;
      blur.uniforms.offset.value.set(0.966 / input.width, 0.966 / input.height);
      blur.uniforms.image.value = input.texture;
      blur.uniforms.threshold.value = k ? 0 : 1;
      renderer.setRenderTarget(target);
      renderer.render(screen, ortho);
    });
    screen.material = grade;
    renderer.setRenderTarget(null);
    renderer.render(screen, ortho);
  }

  function dispose() {
    props.forEach(({ actor, orbit }) => {
      actor.geometry.dispose();
      actor.material.dispose();
      orbit.material.dispose();
    });
    trails.geometry.dispose();
    trails.material.dispose();
    strip.dispose();
    drops.geometry.dispose();
    mistMaterial.dispose();
    [water, beauty, ...filters, sea, blur, grade, screen.geometry].forEach((resource) =>
      resource.dispose(),
    );
  }
  return { draw, dispose };
}
