/**
 * Pure geometry builder for the home terrain (no DOM, no three.js), so it can
 * run in a Web Worker and keep the main thread free while the hero animates.
 *
 * Output is one shared vertex grid (positions, normals, normalised heights)
 * plus, per tile, index buffers for several levels of detail. Tiles let three.js
 * frustum-cull what the camera cannot see and draw near terrain first (early-z);
 * the coarser levels are used for far, fogged tiles. Every tile carries short
 * vertical skirts along its edges so neighbouring tiles at different levels
 * never show cracks.
 */
export interface TerrainBuildInput {
  pixels: Uint8ClampedArray | Uint8Array; // RGBA, height in the red channel
  w: number;
  h: number;
  widthKm: number;
  depthKm: number;
  reliefKm: number;
  cellsX: number;
  cellsZ: number;
  tile: number; // cells per tile edge; divisible by every step
  steps: number[]; // LOD strides, finest first, e.g. [1, 2, 4]
  samples: { u: number; v: number }[]; // points whose terrain height is wanted
}

/** errors[k]: worst vertical gap (km) between level k and the full-resolution surface. */
export interface TerrainTile { center: [number, number, number]; radius: number; levels: (Uint16Array | Uint32Array)[]; errors: number[] }
export interface TerrainBuildOutput {
  position: Float32Array;
  normal: Int8Array;
  height: Float32Array;
  tiles: TerrainTile[];
  sampleHeights: Float32Array; // km, same order as input.samples
}

const SKIRT_KM = 0.15;

export function makeSampler(data: Float32Array, w: number, h: number) {
  return (u: number, v: number) => {
    const x = Math.min(w - 1.001, Math.max(0, u * (w - 1)));
    const y = Math.min(h - 1.001, Math.max(0, v * (h - 1)));
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, i = y0 * w + x0;
    return (data[i] * (1 - fx) + data[i + 1] * fx) * (1 - fy) + (data[i + w] * (1 - fx) + data[i + w + 1] * fx) * fy;
  };
}

export function buildTerrain(inp: TerrainBuildInput): TerrainBuildOutput {
  const { w, h, widthKm, depthKm, reliefKm, cellsX, cellsZ, tile: T, steps } = inp;
  const dem = new Float32Array(w * h);
  for (let i = 0; i < dem.length; i++) dem[i] = inp.pixels[i * 4] / 255;
  const H = makeSampler(dem, w, h);

  const nx = cellsX + 1, nz = cellsZ + 1, grid = nx * nz;
  // Skirt vertices: a lowered copy of every vertex on a tile boundary line.
  const skirtOf = new Int32Array(grid).fill(-1);
  let extra = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (i % T === 0 || j % T === 0) skirtOf[j * nx + i] = grid + extra++;
  const total = grid + extra;

  const position = new Float32Array(total * 3);
  const normal = new Int8Array(total * 3);
  const height = new Float32Array(total);
  const hv = new Float32Array(grid);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) hv[j * nx + i] = H(i / cellsX, j / cellsZ);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i, hh = hv[k];
      position[k * 3] = (i / cellsX - 0.5) * widthKm;
      position[k * 3 + 1] = hh * reliefKm;
      position[k * 3 + 2] = (j / cellsZ - 0.5) * depthKm;
      height[k] = hh;
      const s = skirtOf[k];
      if (s >= 0) {
        position[s * 3] = position[k * 3];
        position[s * 3 + 1] = position[k * 3 + 1] - SKIRT_KM;
        position[s * 3 + 2] = position[k * 3 + 2];
        height[s] = hh;
      }
    }
  }

  // Vertex normals as three.js computeVertexNormals() makes them for this grid
  // (area-weighted sum of the faces around each vertex), so shading matches v3.0.
  const acc = new Float32Array(grid * 3);
  const P = (k: number, c: number) => position[k * 3 + c];
  const addFace = (a: number, b: number, c: number) => {
    const e1x = P(b, 0) - P(a, 0), e1y = P(b, 1) - P(a, 1), e1z = P(b, 2) - P(a, 2);
    const e2x = P(c, 0) - P(a, 0), e2y = P(c, 1) - P(a, 1), e2z = P(c, 2) - P(a, 2);
    // Face normal (area-weighted); orientation is fixed to point up below.
    const nxv = e2y * e1z - e2z * e1y, nyv = e2z * e1x - e2x * e1z, nzv = e2x * e1y - e2y * e1x;
    for (const k of [a, b, c]) { acc[k * 3] += nxv; acc[k * 3 + 1] += nyv; acc[k * 3 + 2] += nzv; }
  };
  for (let j = 0; j < cellsZ; j++) {
    for (let i = 0; i < cellsX; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
      addFace(a, c, b); addFace(b, c, d);
    }
  }
  for (let k = 0; k < grid; k++) {
    const x = acc[k * 3], y = acc[k * 3 + 1], z = acc[k * 3 + 2], len = Math.hypot(x, y, z) || 1;
    const sgn = y < 0 ? -1 : 1; // normals point up
    normal[k * 3] = Math.round(((sgn * x) / len) * 127);
    normal[k * 3 + 1] = Math.round(((sgn * y) / len) * 127);
    normal[k * 3 + 2] = Math.round(((sgn * z) / len) * 127);
    const sk = skirtOf[k];
    if (sk >= 0) { normal[sk * 3] = normal[k * 3]; normal[sk * 3 + 1] = normal[k * 3 + 1]; normal[sk * 3 + 2] = normal[k * 3 + 2]; }
  }

  const Idx = total < 65536 ? Uint16Array : Uint32Array;
  const tiles: TerrainTile[] = [];
  for (let tz = 0; tz < cellsZ / T; tz++) {
    for (let tx = 0; tx < cellsX / T; tx++) {
      const i0 = tx * T, j0 = tz * T, i1 = i0 + T, j1 = j0 + T;
      let minY = Infinity, maxY = -Infinity;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const y = position[(j * nx + i) * 3 + 1]; if (y < minY) minY = y; if (y > maxY) maxY = y; }
      minY -= SKIRT_KM;
      const cx = ((i0 + i1) / 2 / cellsX - 0.5) * widthKm, cz = ((j0 + j1) / 2 / cellsZ - 0.5) * depthKm, cy = (minY + maxY) / 2;
      const radius = Math.hypot((T * widthKm) / cellsX / 2, (maxY - minY) / 2, (T * depthKm) / cellsZ / 2);
      const levels = steps.map((s) => {
        const out: number[] = [];
        for (let j = j0; j < j1; j += s) {
          for (let i = i0; i < i1; i += s) {
            const a = j * nx + i, b = a + s, c = a + s * nx, d = c + s;
            out.push(a, c, b, b, c, d);
          }
        }
        // Skirts on the four edges, both windings so they show from any side.
        const edge = (p: number, q: number) => {
          const ps = skirtOf[p], qs = skirtOf[q];
          out.push(p, ps, q, q, ps, qs, p, q, ps, q, qs, ps);
        };
        for (let i = i0; i < i1; i += s) { edge(j0 * nx + i, j0 * nx + i + s); edge(j1 * nx + i, j1 * nx + i + s); }
        for (let j = j0; j < j1; j += s) { edge(j * nx + i0, (j + s) * nx + i0); edge(j * nx + i1, (j + s) * nx + i1); }
        return Idx.from(out);
      });
      // Geometric error of each level: how far the coarse surface strays from
      // the fine one inside this tile (bilinear estimate over its cells).
      const errors = steps.map((st) => {
        if (st === 1) return 0;
        let e = 0;
        for (let j = j0; j <= j1; j++) {
          for (let i = i0; i <= i1; i++) {
            const ci = Math.min(i1 - st, i0 + Math.floor((i - i0) / st) * st), cj = Math.min(j1 - st, j0 + Math.floor((j - j0) / st) * st);
            const fx = (i - ci) / st, fz = (j - cj) / st;
            const y = (k: number) => position[k * 3 + 1];
            const a = y(cj * nx + ci), b = y(cj * nx + ci + st), c = y((cj + st) * nx + ci), d = y((cj + st) * nx + ci + st);
            const est = (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
            e = Math.max(e, Math.abs(est - y(j * nx + i)));
          }
        }
        return e;
      });
      tiles.push({ center: [cx, cy, cz], radius, levels, errors });
    }
  }

  const sampleHeights = Float32Array.from(inp.samples, (p) => H(p.u, p.v) * reliefKm);
  return { position, normal, height, tiles, sampleHeights };
}

/** Transferable buffers of an output, for postMessage. */
export function transferables(o: TerrainBuildOutput): ArrayBuffer[] {
  return [o.position.buffer, o.normal.buffer, o.height.buffer, o.sampleHeights.buffer, ...o.tiles.flatMap((t) => t.levels.map((l) => l.buffer))] as ArrayBuffer[];
}
