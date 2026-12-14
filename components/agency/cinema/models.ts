import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute } from "three";

// Paired with scripts/energy-3d/mesh.hpp. All model creation happens in C++.
// The mesh buffer is scratch space. Each prop has its own persistent set of joints.
interface ModelLibrary {
  memory: WebAssembly.Memory;
  build(index: number): number;
  vertices(): number;
  vertexCount(): number;
  indices(): number;
  pose(index: number, seconds: number, pressure: number, phase: number): number;
}

export async function openModels(wasm: ArrayBuffer) {
  const { instance } = await WebAssembly.instantiate(wasm, { math: { sin: Math.sin, cos: Math.cos } });
  const core = instance.exports as unknown as ModelLibrary;
  return function makeProp(index: number) {
    const count = core.build(index);
    if (!count) throw new Error("Unknown Energy Media prop");
    const { buffer } = core.memory;
    const vertices = new InterleavedBuffer(
      new Float32Array(buffer, core.vertices(), core.vertexCount() * 8).slice(),
      8,
    );
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new InterleavedBufferAttribute(vertices, 3, 0));
    geometry.setAttribute("normal", new InterleavedBufferAttribute(vertices, 3, 3));
    geometry.setAttribute("finish", new InterleavedBufferAttribute(vertices, 1, 6));
    geometry.setAttribute("part", new InterleavedBufferAttribute(vertices, 1, 7));
    geometry.setIndex(new BufferAttribute(new Uint16Array(buffer, core.indices(), count).slice(), 1));
    const joints = new Float32Array(buffer, core.pose(index, 0, 0, 0), 8 * 16);
    return {
      geometry,
      joints,
      pose: (seconds: number, pressure: number, phase: number) => {
        core.pose(index, seconds, pressure, phase);
      },
    };
  };
}
export type ModelFactory = Awaited<ReturnType<typeof openModels>>;
