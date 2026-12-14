// Run with --build to compile, or with no arguments to validate the shipped
// binary. No compiler is needed on the web server or for an ordinary Next build.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const binary = "public/brand/energy/cinema/models.wasm";
const source = "scripts/energy-3d/";
const sectionName = "energy-source";
const hash = createHash("sha256");
for (const name of ["mesh.hpp", "models.cpp"]) {
  hash.update(readFileSync(source + name, "utf8").replace(/\r\n/g, "\n"));
}
const fingerprint = hash.digest();

function compile() {
  const output = join(tmpdir(), "energy-" + randomUUID() + ".wasm");
  const compiler = process.env.CXX || process.env.ZIG || "zig";
  const target = process.env.CXX ? ["--target=wasm32"] : ["c++", "-target", "wasm32-freestanding"];
  try {
    const result = spawnSync(
      compiler,
      [
        ...target,
        "-std=c++17",
        "-nostdlib",
        "-ffreestanding",
        "-fno-exceptions",
        "-fno-rtti",
        "-Wall",
        "-Wextra",
        "-O3",
        "-Wl,--no-entry",
        "-Wl,--strip-all",
        "-Wl,--export-memory",
        "-Wl,-z,stack-size=131072",
        source + "models.cpp",
        "-o",
        output,
      ],
      { stdio: "inherit", windowsHide: true },
    );
    if (result.error) throw result.error;
    assert.equal(result.status, 0, "C++ compilation failed");
    // WebAssembly custom section 0, with one-byte lengths for this short name
    // and fixed-size checksum. Ignore checkout-specific line endings.
    const name = Buffer.from(sectionName);
    const payload = Buffer.concat([Buffer.from([name.length]), name, fingerprint]);
    assert(payload.length < 128);
    return Buffer.concat([readFileSync(output), Buffer.from([0, payload.length]), payload]);
  } finally {
    rmSync(output, { force: true });
  }
}

function check(bytes) {
  const module = new WebAssembly.Module(bytes);
  const [section] = WebAssembly.Module.customSections(module, sectionName);
  assert(
    section && fingerprint.equals(Buffer.from(section)),
    "Rebuild the model library with npm run build:energy-3d.",
  );
  const imports = WebAssembly.Module.imports(module).map(({ module, name }) => module + "." + name);
  assert.deepEqual(imports.sort(), ["math.cos", "math.sin"]);
  const model = new WebAssembly.Instance(module, { math: Math }).exports;
  const { buffer } = model.memory;
  const poses = new Set();
  let triangles = 0;
  for (let i = 0; i < 7; i++) {
    const count = model.build(i);
    const length = model.vertexCount();
    assert(count > 0 && count % 3 === 0 && length > 0 && length < 65536);
    const v = new Float32Array(buffer, model.vertices(), length * 8);
    const indices = new Uint16Array(buffer, model.indices(), count);
    assert(indices.every((k) => k < length));
    assert(v.every(Number.isFinite));
    for (let j = 0; j < v.length; j += 8) {
      assert(Math.max(Math.abs(v[j]), Math.abs(v[j + 1]), Math.abs(v[j + 2])) < 6);
      assert(
        Math.abs(Math.hypot(v[j + 3], v[j + 4], v[j + 5]) - 1) < 0.0001,
        "Unit normal in chapter " + i,
      );
      assert(Number.isInteger(v[j + 6]) && v[j + 6] >= 0 && v[j + 6] <= 13);
      assert(Number.isInteger(v[j + 7]) && v[j + 7] >= 0 && v[j + 7] < 8);
    }
    const address = model.pose(i, 1, 0, 0);
    assert(address && !poses.has(address));
    poses.add(address);
    const joints = new Float32Array(buffer, address, 128);
    const initial = joints.slice();
    for (let tick = 1; tick <= 24; tick++) {
      const t = tick / 24;
      assert.equal(model.pose(i, 1, Math.sin(t * Math.PI) ** 2, t), address);
      assert(joints.every(Number.isFinite));
      if (tick === 12) assert.notDeepEqual(joints, initial, "Inert action on chapter " + i);
      if (tick === 24)
        assert(
          joints.every((x, n) => Math.abs(x - initial[n]) < 0.0001),
          "Jump at the end of chapter " + i,
        );
    }
    triangles += count / 3;
  }
  assert.equal(model.build(-1), 0);
  assert.equal(model.build(7), 0);
  assert.equal(model.pose(7, 0, 0, 0), 0);
  assert.equal(model.memory.buffer, buffer);
  console.log(
    "Energy Media · 7 C++ models, " +
      triangles +
      " triangles, " +
      bytes.length +
      " bytes. Geometry, joints and interaction loops verified.",
  );
}

const building = process.argv.includes("--build");
const bytes = building ? compile() : readFileSync(binary);
check(bytes);
if (building) writeFileSync(binary, bytes);
