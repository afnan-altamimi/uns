/**
 * Scenes 01–03: a real-terrain model of the Madinah basin rendered with
 * three.js. Elevation comes from public/terrain/dem.png (SRTM via AWS Terrain
 * Tiles), roads from the Overture network (pre-draped in public/terrain/roads.bin),
 * and every marker from verified place coordinates. The look (colour,
 * contours, light) is artistic; the geometry is real. Lazy-loaded only when
 * WebGL2 is usable.
 *
 * Performance model (v3.1):
 * - Geometry is built in a Web Worker (main-thread fallback), as LOD tiles that
 *   share one vertex buffer; far tiles use coarser levels, off-screen tiles are culled.
 * - Nothing renders unless the caller asks (`render(p)` on scroll); the UNS pulse
 *   is a CSS animation positioned from the 3D projection, so an idle scene costs no GPU.
 * - Resolution adapts to the measured frame time; very slow devices drop to
 *   30 fps and, as a last resort, hand back to the still image.
 * - CPU copies of GPU buffers are released after upload; everything is freed on dispose.
 */
import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, LineBasicMaterial, LineSegments, Mesh,
  PerspectiveCamera, Scene, ShaderMaterial, Sphere, Vector2, Vector3, WebGLRenderer,
  AdditiveBlending, MeshBasicMaterial, CylinderGeometry, Group,
} from 'three';
import { WIDTH_KM, DEPTH_KM, RELIEF_KM, DEM, toXZ, toUV } from '../../lib/terrain';
import { withBase } from '../../lib/base';
import { buildTerrain, type TerrainBuildOutput } from './terrain-build';
import TerrainWorker from './terrain-worker?worker';

export interface TerrainPoint { id: string; lat: number; lng: number; kind: 'uns' | 'landmark' | 'near' }
export interface TerrainOptions {
  canvas: HTMLCanvasElement;
  labels: HTMLElement;
  pulse: HTMLElement | null;
  points: TerrainPoint[];
  mobile: boolean;
  /** Called if the device cannot keep up even at the lowest quality. */
  onTooSlow?: () => void;
}
export interface TerrainStats { frames: number; pixelRatio: number; halfRate: boolean; frameMs: number; drawCalls: number; triangles: number; tilesDrawn: number; geometries: number }
export interface TerrainHandle {
  /** Render the scene for scroll progress p (call from requestAnimationFrame).
   *  Returns false when the frame was deferred (30 fps mode): call again next frame. */
  render(p: number): boolean;
  resize(): void;
  setActive(on: boolean): void;
  stats(): TerrainStats;
  readonly halfRate: boolean;
  dispose(): void;
}

const C = {
  ink: new Color('#161913'), night: new Color('#20251b'), olive: new Color('#424c38'),
  brown: new Color('#947455'), sand: new Color('#cbb99f'), ivory: new Color('#f5f0e6'),
  haze: new Color('#5b5243'),
};

const VERT = /* glsl */ `
  attribute float aH;
  varying float vH;
  varying vec3 vN;
  varying vec3 vW;
  varying float vDepth;
  void main() {
    vH = aH;
    vN = normal;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vec4 mv = viewMatrix * w;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

// Same look as v3.0; the anti-aliased lines now share one derivative each
// (fwidth(x / k) * k == fwidth(x)), and the rings are skipped until revealed.
const FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uLight;
  uniform vec3 uInk; uniform vec3 uNight; uniform vec3 uOlive; uniform vec3 uBrown; uniform vec3 uSand; uniform vec3 uHaze;
  uniform float uRange;     // metres between min and max
  uniform float uContour;   // 0..1
  uniform vec2 uUns;
  uniform float uRings;     // 0..1 reveal
  uniform float uFogNear; uniform float uFogFar;
  uniform float uWarm;      // dawn warmth 0..1
  varying float vH; varying vec3 vN; varying vec3 vW; varying float vDepth;

  float line(float v, float fw) {
    float f = abs(fract(v - 0.5) - 0.5);
    return 1.0 - smoothstep(0.0, fw, f);
  }
  void main() {
    vec3 n = normalize(vN);
    float lam = max(dot(n, normalize(uLight)), 0.0);
    float rim = 1.0 - max(n.y, 0.0); rim *= rim;
    vec3 base = mix(uInk, uNight, smoothstep(0.0, 0.06, vH));
    base = mix(base, uOlive * 0.85, smoothstep(0.05, 0.28, vH));
    base = mix(base, uBrown, smoothstep(0.25, 0.65, vH));
    base = mix(base, uSand, smoothstep(0.6, 1.0, vH) * 0.75);
    float l2 = lam * lam; float l6 = l2 * l2 * l2;
    vec3 col = base * (0.42 + 0.95 * lam) + uSand * rim * 0.12 * uWarm;
    col += uBrown * l6 * 0.35 * uWarm;
    // Contours every 20 m of real elevation, every 100 m stronger.
    float elev = vH * uRange;
    float fe = fwidth(elev);
    float c1 = line(elev / 20.0, fe / 20.0) * 0.18;
    float c5 = line(elev / 100.0, fe * 1.4 / 100.0) * 0.35;
    col = mix(col, uSand, max(c1, c5) * uContour);
    // Distance rings around UNS (1, 3, 5, 10 km), revealed outward.
    if (uRings > 0.0005) {
      float d = distance(vW.xz, uUns);
      float fd = fwidth(d) * 1.2;
      float reveal = smoothstep(uRings * 10.6 + 0.4, uRings * 10.6 - 0.2, d);
      float rings = max(max(line(d, fd), line(d / 3.0, fd)), max(line(d / 5.0, fd), line(d / 10.0, fd)));
      col = mix(col, vec3(0.96, 0.94, 0.9), rings * reveal * 0.55);
    }
    // Atmosphere
    float fog = smoothstep(uFogNear, uFogFar, vDepth);
    col = mix(col, uHaze, fog);
    gl_FragColor = vec4(col, 1.0);
  }
`;

interface Key { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number }

/** Run the geometry build in a worker when the browser can decode images there. */
async function buildGeometry(input: Omit<Parameters<typeof buildTerrain>[0], 'pixels' | 'w' | 'h'>): Promise<TerrainBuildOutput> {
  const demUrl = new URL(withBase('terrain/dem.png'), location.href).href;
  if (typeof OffscreenCanvas !== 'undefined' && 'createImageBitmap' in window) {
    try {
      return await new Promise<TerrainBuildOutput>((resolve, reject) => {
        const wk = new TerrainWorker();
        wk.onmessage = (e: MessageEvent<{ ok: boolean; out?: TerrainBuildOutput; error?: string }>) => {
          wk.terminate();
          if (e.data.ok && e.data.out) resolve(e.data.out); else reject(new Error(e.data.error));
        };
        wk.onerror = (e) => { wk.terminate(); reject(e); };
        wk.postMessage({ ...input, demUrl });
      });
    } catch { /* fall through to the main thread */ }
  }
  const img = new Image();
  img.src = demUrl;
  await img.decode();
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth; cv.height = img.naturalHeight;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const pixels = ctx.getImageData(0, 0, cv.width, cv.height).data;
  cv.width = cv.height = 0;
  return buildTerrain({ ...input, pixels, w: img.naturalWidth, h: img.naturalHeight });
}

/** Release the CPU copy once the GPU has it. */
function freeAfterUpload<T extends BufferAttribute>(a: T): T {
  a.onUpload(function (this: BufferAttribute) { (this as unknown as { array: unknown }).array = null; });
  return a;
}

/** A rough device tier from what the browser exposes; only used for the starting resolution. */
function weakGpu(gl: WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    return /Mali-[4T]|Mali-G(31|51|52|57)|Adreno \(TM\) [3-5]\d\d|PowerVR|Intel.*HD Graphics [2-5]\d{2,3}|SwiftShader|llvmpipe/i.test(name);
  } catch { return false; }
}

export async function initTerrain(o: TerrainOptions): Promise<TerrainHandle> {
  const UNS = { lat: 24.42998, lng: 39.642516 };
  const anchorsIn = [UNS, ...o.points];
  // Mobile uses fewer, larger tiles: draw calls cost more than vertices there.
  const grid = o.mobile ? { cellsX: 160, cellsZ: 160, tile: 40, steps: [1, 2, 4] } : { cellsX: 256, cellsZ: 224, tile: 32, steps: [1, 2, 4] };
  const LOD_PX = 0.6; // a coarser level is used only if its worst error projects below this many CSS pixels

  const [built, roadsBuf] = await Promise.all([
    buildGeometry({
      widthKm: WIDTH_KM, depthKm: DEPTH_KM, reliefKm: RELIEF_KM, ...grid,
      samples: anchorsIn.map((p) => { const [u, v] = toUV(p.lat, p.lng); return { u, v }; }),
    }),
    fetch(withBase('terrain/roads.bin')).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null),
  ]);
  const heightOf = (i: number) => built.sampleHeights[i];

  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: !o.mobile, alpha: true, powerPreference: o.mobile ? 'low-power' : 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const gl = renderer.getContext() as WebGL2RenderingContext;

  // Resolution: the v3.0 caps are the ceiling; the floor keeps the scene readable.
  const maxRatio = Math.min(window.devicePixelRatio || 1, o.mobile ? 1.5 : 2);
  const minRatio = Math.min(maxRatio, 0.75);
  // `?terrain=max` pins the v3.0 resolution and turns adaptation off (for measurements).
  const adaptive = new URLSearchParams(location.search).get('terrain') !== 'max';
  let ratio = adaptive && weakGpu(gl) ? Math.min(maxRatio, 1) : maxRatio;
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.05, 120);

  // Terrain: tiles x levels, all sharing one vertex buffer.
  const pos = freeAfterUpload(new BufferAttribute(built.position, 3));
  const nrm = freeAfterUpload(new BufferAttribute(built.normal, 3, true));
  const hgt = freeAfterUpload(new BufferAttribute(built.height, 1));
  const [ux, uz] = toXZ(UNS.lat, UNS.lng);
  const uniforms = {
    uLight: { value: new Vector3(0.75, 0.38, 0.2) },
    uInk: { value: C.ink }, uNight: { value: C.night }, uOlive: { value: C.olive }, uBrown: { value: C.brown }, uSand: { value: C.sand }, uHaze: { value: C.haze.clone() },
    uRange: { value: DEM.elevation.max - DEM.elevation.min },
    uContour: { value: 0 }, uUns: { value: new Vector2(ux, uz) }, uRings: { value: 0 },
    uFogNear: { value: 8 }, uFogFar: { value: 34 }, uWarm: { value: 0.4 },
  };
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
  const terrain = new Group();
  const tiles = built.tiles.map((t) => {
    const center = new Vector3(...t.center);
    const meshes = t.levels.map((idx) => {
      const g = new BufferGeometry();
      g.setAttribute('position', pos);
      g.setAttribute('normal', nrm);
      g.setAttribute('aH', hgt);
      g.setIndex(freeAfterUpload(new BufferAttribute(idx, 1)));
      g.boundingSphere = new Sphere(center.clone(), t.radius);
      const m = new Mesh(g, mat);
      m.visible = false;
      m.matrixAutoUpdate = false;
      terrain.add(m);
      return m;
    });
    return { center, radius: t.radius, errors: t.errors, meshes };
  });
  terrain.matrixAutoUpdate = false;
  scene.add(terrain);

  // Roads (real geometry, pre-draped in metres), drawn additively.
  const roadMat = new LineBasicMaterial({ color: C.sand, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  const majorMat = new LineBasicMaterial({ color: C.ivory, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  if (roadsBuf && new Uint32Array(roadsBuf, 0, 1)[0] === 0x524e5331) {
    const [n1, n2, n3] = new Uint32Array(roadsBuf, 4, 3);
    const all = new Int16Array(roadsBuf, 16);
    const parts: [Int16Array, LineBasicMaterial][] = [
      [all.subarray(0, n1 * 3), majorMat],
      [all.subarray(n1 * 3, (n1 + n2 + (o.mobile ? 0 : n3)) * 3), roadMat],
    ];
    for (const [arr, m] of parts) {
      const g = new BufferGeometry();
      g.setAttribute('position', freeAfterUpload(new BufferAttribute(arr, 3)));
      g.computeBoundingSphere(); // three.js needs it for sorting; compute before the CPU copy is released
      const seg = new LineSegments(g, m);
      seg.scale.setScalar(0.001);
      seg.updateMatrix();
      seg.matrixAutoUpdate = false;
      seg.frustumCulled = false;
      seg.renderOrder = 2;
      scene.add(seg);
    }
  }

  // UNS marker: a light column (the pulse on the ground is a CSS layer).
  const uy = heightOf(0);
  const beam = new Mesh(new CylinderGeometry(0.008, 0.008, 0.7, 8, 1, true), new MeshBasicMaterial({ color: C.ivory, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  beam.position.set(ux, uy + 0.35, uz);
  beam.updateMatrix();
  beam.matrixAutoUpdate = false;
  scene.add(beam);
  const ringC = new Vector3(ux, uy + 0.02, uz);
  const ringX = new Vector3(ux + 0.19, uy + 0.02, uz);
  const ringZ = new Vector3(ux, uy + 0.02, uz + 0.19);

  // Camera path (scroll-driven, never time-driven).
  const [hx, hz] = toXZ(24.4672, 39.6112); // the Prophet's Mosque, for framing
  const keys: Key[] = [
    { t: 0, pos: [-9.5, 7.2, 19], look: [-1.5, 0.2, -5], fov: 36 },
    { t: 0.34, pos: [-4.2, 4.6, 10.5], look: [hx, 0.1, hz - 1], fov: 38 },
    { t: 0.62, pos: [ux - 3.2, 3.4, uz + 5.4], look: [(ux + hx) / 2, 0, (uz + hz) / 2], fov: 40 },
    { t: 1, pos: [ux + 1.4, 3.1, uz + 4.6], look: [ux - 0.4, uy, uz - 0.6], fov: 42 },
  ];
  const posCurve = new CatmullRomCurve3(keys.map((k) => new Vector3(...k.pos)), false, 'centripetal');
  const lookCurve = new CatmullRomCurve3(keys.map((k) => new Vector3(...k.look)), false, 'centripetal');
  const tmpLook = new Vector3();

  // HTML labels anchored to world positions.
  const labelEls = new Map<string, HTMLElement>();
  o.labels.querySelectorAll<HTMLElement>('[data-label]').forEach((el) => labelEls.set(el.dataset.label!, el));
  const anchors = o.points.map((p, i) => {
    const [x, z] = toXZ(p.lat, p.lng);
    const el = labelEls.get(p.id);
    return { el, from: Number(el?.dataset.from ?? 0), to: Number(el?.dataset.to ?? 1), last: '', v: new Vector3(x, heightOf(i + 1) + (p.kind === 'uns' ? 0.3 : 0.06), z) };
  });
  const proj = new Vector3(), pa = new Vector3(), pb = new Vector3();

  let active = true, w = 1, h = 1, lastP = -1, dead = false;
  const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function resize() {
    const r = o.canvas.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    lastP = -1;
  }

  // Adaptive quality from the interval between consecutive rendered frames.
  let ema = 16.7, samples = 0, lastFrame = 0, lastChange = performance.now(), halfRate = false, goodSince = 0, ceiling = maxRatio;
  function adapt(now: number) {
    const dt = now - lastFrame;
    lastFrame = now;
    // Idle gaps reset lastFrame (render with an unchanged p) or exceed 400 ms. The limit used to be 120 ms,
    // which threw away every sample on devices drawing below ~8 fps, so they never fell back to the still image.
    if (dt <= 0 || dt > 400) return;
    const per = halfRate ? dt / 2 : dt;
    ema += (per - ema) * 0.12;
    samples++;
    // Hopeless (under ~12 fps even after the first samples): go straight to the still image rather than
    // stepping down for several seconds while the visitor waits.
    if (samples >= 12 && ema > 80) { dead = true; o.onTooSlow?.(); return; }
    if (samples < 12 || now - lastChange < 900) return;
    if (ema > 21) {
      if (ratio > minRatio + 0.01) {
        ceiling = ratio; // never climb back above a level that was too slow
        setRatio(Math.max(minRatio, ratio * 0.8), now);
      } else if (!halfRate) {
        halfRate = true; samples = 0; lastChange = now;
      } else if (ema > 45 && samples > 40) {
        dead = true; o.onTooSlow?.();
      }
      goodSince = 0;
    } else if (ema < 17.5) {
      if (!goodSince) goodSince = now;
      if (now - goodSince > 6000 && ratio < Math.min(maxRatio, ceiling) - 0.01 && !halfRate) setRatio(Math.min(ceiling, ratio * 1.15), now);
    } else goodSince = 0;
  }
  function setRatio(r: number, now: number) {
    ratio = r; renderer.setPixelRatio(r); resize(); samples = 0; lastChange = now; goodSince = 0;
  }

  let frameNo = 0, pulseOn = false, rendered = 0;
  function render(p: number) {
    if (!active || dead) return true;
    if (Math.abs(p - lastP) < 1e-5) { lastFrame = 0; return true; }
    if (halfRate && (frameNo++ & 1)) return false;
    if (adaptive) adapt(performance.now());
    lastP = p;
    const tt = Math.min(0.9999, Math.max(0.0001, p));
    posCurve.getPoint(tt, camera.position);
    lookCurve.getPoint(tt, tmpLook);
    // A slight portrait adjustment: pull back so the basin still fits.
    if (w / h < 0.8) camera.position.lerp(tmpLook, -0.28);
    camera.fov = 36 + 6 * tt + (w / h < 0.8 ? 10 : 0);
    camera.updateProjectionMatrix();
    camera.lookAt(tmpLook);
    camera.updateMatrixWorld();

    // Level of detail per tile from screen-space error: flat or distant tiles
    // get coarse levels, ridgelines keep full detail (culling happens in three.js).
    const pxPerKmAt1 = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
    for (const t of tiles) {
      const d = Math.max(0.5, camera.position.distanceTo(t.center) - t.radius);
      let lvl = 0;
      for (let k = 1; k < t.meshes.length; k++) if ((t.errors[k] * pxPerKmAt1) / d < LOD_PX) lvl = k;
      for (let k = 0; k < t.meshes.length; k++) t.meshes[k].visible = k === lvl;
    }

    uniforms.uContour.value = 0.25 + 0.75 * ss(0.18, 0.5, p);
    uniforms.uRings.value = ss(0.62, 0.95, p);
    uniforms.uWarm.value = 0.35 + 0.65 * ss(0, 0.5, p);
    uniforms.uLight.value.set(0.75 - 0.5 * p, 0.35 + 0.3 * p, 0.2 + 0.3 * p);
    uniforms.uFogNear.value = 7 - 3 * p;
    uniforms.uFogFar.value = 34 - 14 * p;
    roadMat.opacity = 0.05 + 0.35 * ss(0.2, 0.55, p);
    majorMat.opacity = 0.12 + 0.5 * ss(0.15, 0.5, p);
    const m = ss(0.58, 0.8, p);
    (beam.material as MeshBasicMaterial).opacity = 0.65 * m;
    beam.visible = m > 0.001;

    renderer.render(scene, camera);
    rendered++;

    for (const a of anchors) {
      if (!a.el) continue;
      const o2 = ss(a.from, a.from + 0.06, p) * (1 - ss(a.to - 0.06, a.to, p));
      let style = 'opacity:0';
      if (o2 > 0.001) {
        proj.copy(a.v).project(camera);
        const vis = proj.z < 1 && Math.abs(proj.x) < 1.1 && Math.abs(proj.y) < 1.1;
        if (vis) style = `opacity:${o2.toFixed(3)};transform:translate3d(${(((proj.x + 1) / 2) * w).toFixed(1)}px,${(((1 - proj.y) / 2) * h).toFixed(1)}px,0)`;
      }
      if (style !== a.last) { a.el.style.cssText = style; a.last = style; }
    }

    // Ground pulse: an ellipse fitted to the projected ring, animated by CSS.
    if (o.pulse) {
      if (m > 0.001) {
        proj.copy(ringC).project(camera); pa.copy(ringX).project(camera); pb.copy(ringZ).project(camera);
        const cx = ((proj.x + 1) / 2) * w, cy = ((1 - proj.y) / 2) * h;
        const ax = ((pa.x + 1) / 2) * w - cx, ay = ((1 - pa.y) / 2) * h - cy;
        const bx = ((pb.x + 1) / 2) * w - cx, by = ((1 - pb.y) / 2) * h - cy;
        o.pulse.style.cssText = `opacity:${m.toFixed(3)};transform:matrix(${(ax / 50).toFixed(4)},${(ay / 50).toFixed(4)},${(bx / 50).toFixed(4)},${(by / 50).toFixed(4)},${cx.toFixed(1)},${cy.toFixed(1)})`;
      } else o.pulse.style.cssText = 'opacity:0';
      if ((m > 0.001) !== pulseOn) { pulseOn = !pulseOn; o.pulse.toggleAttribute('data-on', pulseOn); }
    }
    return true;
  }

  // Compile shaders before the first frame where the browser can do it in parallel.
  if (renderer.extensions.has('KHR_parallel_shader_compile')) {
    try { await renderer.compileAsync(scene, camera); } catch { /* compile on first render */ }
  }
  resize();

  const onLost = (e: Event) => { e.preventDefault(); dead = true; o.onTooSlow?.(); };
  o.canvas.addEventListener('webglcontextlost', onLost);

  return {
    render,
    resize,
    setActive(on) { active = on; lastFrame = 0; if (on) lastP = -1; },
    get halfRate() { return halfRate; },
    stats() {
      let tilesDrawn = 0;
      for (const t of tiles) for (const m of t.meshes) if (m.visible) tilesDrawn++;
      return { frames: rendered, pixelRatio: ratio, halfRate, frameMs: +ema.toFixed(1), drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, tilesDrawn, geometries: renderer.info.memory.geometries };
    },
    dispose() {
      dead = true;
      o.canvas.removeEventListener('webglcontextlost', onLost);
      scene.traverse((obj) => {
        const mm = obj as Mesh;
        mm.geometry?.dispose();
        (mm.material as { dispose?: () => void } | undefined)?.dispose?.();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
