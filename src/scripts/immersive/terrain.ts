/**
 * Scenes 01–03: a real-terrain model of the Madinah basin rendered with
 * three.js. Elevation comes from public/terrain/dem.png (SRTM via AWS Terrain
 * Tiles), roads from the bundled Overture road network, and every marker from
 * verified place coordinates. The look (colour, contours, light) is artistic;
 * the geometry is real. This module is lazy-loaded only when WebGL is usable.
 */
import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, LineBasicMaterial, LineSegments, Mesh,
  PerspectiveCamera, RingGeometry, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
  AdditiveBlending, MeshBasicMaterial, DoubleSide, CylinderGeometry,
} from 'three';
import { WIDTH_KM, DEPTH_KM, RELIEF_KM, DEM, toXZ, toUV } from '../../lib/terrain';
import { withBase } from '../../lib/base';

export interface TerrainPoint { id: string; lat: number; lng: number; kind: 'uns' | 'landmark' | 'near' }
export interface TerrainOptions {
  canvas: HTMLCanvasElement;
  labels: HTMLElement;
  points: TerrainPoint[];
  mobile: boolean;
}
export interface TerrainHandle { setProgress(p: number): void; resize(): void; setActive(on: boolean): void; dispose(): void }

const C = {
  ink: new Color('#161913'), night: new Color('#20251b'), olive: new Color('#424c38'),
  brown: new Color('#947455'), sand: new Color('#cbb99f'), ivory: new Color('#f5f0e6'),
  haze: new Color('#5b5243'),
};

async function loadHeights(): Promise<{ w: number; h: number; data: Float32Array }> {
  const img = new Image();
  img.decoding = 'async';
  img.src = withBase('terrain/dem.png');
  await img.decode();
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth; cv.height = img.naturalHeight;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
  const data = new Float32Array(cv.width * cv.height);
  for (let i = 0; i < data.length; i++) data[i] = px[i * 4] / 255;
  return { w: cv.width, h: cv.height, data };
}

function sampler(hm: { w: number; h: number; data: Float32Array }) {
  return (u: number, v: number) => {
    const x = Math.min(hm.w - 1.001, Math.max(0, u * (hm.w - 1)));
    const y = Math.min(hm.h - 1.001, Math.max(0, v * (hm.h - 1)));
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, i = y0 * hm.w + x0;
    const d = hm.data;
    return (d[i] * (1 - fx) + d[i + 1] * fx) * (1 - fy) + (d[i + hm.w] * (1 - fx) + d[i + hm.w + 1] * fx) * fy;
  };
}

const VERT = /* glsl */ `
  attribute float aH;
  varying float vH;
  varying vec3 vN;
  varying vec3 vW;
  varying float vDepth;
  void main() {
    vH = aH;
    vN = normalize(normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vec4 mv = viewMatrix * w;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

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

  float line(float v, float w) {
    float f = abs(fract(v - 0.5) - 0.5);
    float fw = fwidth(v) * w;
    return 1.0 - smoothstep(0.0, fw, f);
  }
  void main() {
    vec3 n = normalize(vN);
    float lam = max(dot(n, normalize(uLight)), 0.0);
    float rim = pow(1.0 - max(n.y, 0.0), 2.0);
    vec3 base = mix(uInk, uNight, smoothstep(0.0, 0.06, vH));
    base = mix(base, uOlive * 0.85, smoothstep(0.05, 0.28, vH));
    base = mix(base, uBrown, smoothstep(0.25, 0.65, vH));
    base = mix(base, uSand, smoothstep(0.6, 1.0, vH) * 0.75);
    vec3 col = base * (0.42 + 0.95 * lam) + uSand * rim * 0.12 * uWarm;
    col += uBrown * pow(lam, 6.0) * 0.35 * uWarm;
    // Contours every 20 m of real elevation, every 100 m stronger.
    float elev = vH * uRange;
    float c1 = line(elev / 20.0, 1.0) * 0.18;
    float c5 = line(elev / 100.0, 1.4) * 0.35;
    col = mix(col, uSand, max(c1, c5) * uContour);
    // Distance rings around UNS (1, 3, 5, 10 km), revealed outward.
    float d = distance(vW.xz, uUns);
    float reveal = smoothstep(uRings * 10.6 + 0.4, uRings * 10.6 - 0.2, d);
    float rings = 0.0;
    for (int i = 0; i < 4; i++) {
      float r = i == 0 ? 1.0 : i == 1 ? 3.0 : i == 2 ? 5.0 : 10.0;
      rings = max(rings, line(d / r, 1.2 * r));
    }
    col = mix(col, vec3(0.96, 0.94, 0.9), rings * reveal * 0.55);
    // Atmosphere
    float fog = smoothstep(uFogNear, uFogFar, vDepth);
    col = mix(col, uHaze, fog);
    gl_FragColor = vec4(col, 1.0);
  }
`;

interface Key { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number }

export async function initTerrain(o: TerrainOptions): Promise<TerrainHandle> {
  const hm = await loadHeights();
  const H = sampler(hm);
  const heightAt = (lat: number, lng: number) => {
    const [u, v] = toUV(lat, lng);
    return H(u, v) * RELIEF_KM;
  };

  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: !o.mobile, alpha: true, powerPreference: o.mobile ? 'low-power' : 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, o.mobile ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.05, 120);

  // Terrain mesh
  const nx = o.mobile ? 150 : 256;
  const ny = Math.round(nx * (DEPTH_KM / WIDTH_KM));
  const pos = new Float32Array(nx * ny * 3);
  const hAttr = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const u = i / (nx - 1), v = j / (ny - 1), h = H(u, v), k = j * nx + i;
      pos[k * 3] = (u - 0.5) * WIDTH_KM;
      pos[k * 3 + 1] = h * RELIEF_KM;
      pos[k * 3 + 2] = (v - 0.5) * DEPTH_KM;
      hAttr[k] = h;
    }
  }
  const idx = new Uint32Array((nx - 1) * (ny - 1) * 6);
  let q = 0;
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
      idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d;
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aH', new BufferAttribute(hAttr, 1));
  geo.setIndex(new BufferAttribute(idx, 1));
  geo.computeVertexNormals();

  const [ux, uz] = toXZ(24.42998, 39.642516);
  const uniforms = {
    uLight: { value: new Vector3(0.75, 0.38, 0.2) },
    uInk: { value: C.ink }, uNight: { value: C.night }, uOlive: { value: C.olive }, uBrown: { value: C.brown }, uSand: { value: C.sand }, uHaze: { value: C.haze.clone() },
    uRange: { value: DEM.elevation.max - DEM.elevation.min },
    uContour: { value: 0 }, uUns: { value: new Vector2(ux, uz) }, uRings: { value: 0 },
    uFogNear: { value: 8 }, uFogFar: { value: 34 }, uWarm: { value: 0.4 },
  };
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
  scene.add(new Mesh(geo, mat));

  // Roads (real geometry), draped on the terrain.
  const roadMat = new LineBasicMaterial({ color: C.sand, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  const majorMat = new LineBasicMaterial({ color: C.ivory, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  fetch(withBase('map/roads.geojson'))
    .then((r) => r.json())
    .then((gj: { features: { properties: { r: number }; geometry: { type: string; coordinates: number[][] | number[][][] } }[] }) => {
      const minor: number[] = [], major: number[] = [];
      for (const f of gj.features) {
        const lines = (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][];
        const out = f.properties.r === 1 ? major : minor;
        if (o.mobile && f.properties.r === 3) continue;
        for (const ln of lines) {
          for (let k = 0; k < ln.length - 1; k++) {
            for (const [lng, lat] of [ln[k], ln[k + 1]]) {
              const [x, z] = toXZ(lat, lng);
              out.push(x, heightAt(lat, lng) + 0.012, z);
            }
          }
        }
      }
      for (const [arr, m] of [[minor, roadMat], [major, majorMat]] as const) {
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(new Float32Array(arr), 3));
        const seg = new LineSegments(g, m);
        seg.renderOrder = 2;
        scene.add(seg);
      }
      dirty = true;
    })
    .catch(() => { /* roads are an enhancement */ });

  // UNS marker: a light column and a pulsing ring on the ground.
  const uy = heightAt(24.42998, 39.642516);
  const beam = new Mesh(new CylinderGeometry(0.008, 0.008, 0.7, 8, 1, true), new MeshBasicMaterial({ color: C.ivory, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  beam.position.set(ux, uy + 0.35, uz);
  scene.add(beam);
  const ringMat = new MeshBasicMaterial({ color: C.sand, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false });
  const ring = new Mesh(new RingGeometry(0.16, 0.19, 48), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(ux, uy + 0.02, uz);
  scene.add(ring);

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
  const anchors = o.points.map((p) => {
    const [x, z] = toXZ(p.lat, p.lng);
    return { ...p, v: new Vector3(x, heightAt(p.lat, p.lng) + (p.kind === 'uns' ? 0.3 : 0.06), z) };
  });
  const proj = new Vector3();

  let progress = 0, dirty = true, active = true, raf = 0, w = 1, h = 1;
  const t0 = performance.now();
  const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function resize() {
    const r = o.canvas.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  }

  // Adaptive quality: if the first frames are slow, drop resolution once.
  let frames = 0, slow = 0, lastT = performance.now();

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (!active) return;
    const pulse = progress > 0.6;
    if (!dirty && !pulse) return;
    dirty = false;
    const p = progress;
    const tt = Math.min(0.9999, Math.max(0.0001, p));
    posCurve.getPoint(tt, camera.position);
    lookCurve.getPoint(tt, tmpLook);
    // A slight portrait adjustment: pull back so the basin still fits.
    if (w / h < 0.8) camera.position.lerp(tmpLook, -0.28);
    camera.fov = 36 + 6 * tt + (w / h < 0.8 ? 10 : 0);
    camera.updateProjectionMatrix();
    camera.lookAt(tmpLook);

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
    const k = ((now - t0) / 2400) % 1;
    ring.scale.setScalar(1 + k * 2.2);
    ringMat.opacity = m * (1 - k) * 0.8;

    renderer.render(scene, camera);

    for (const a of anchors) {
      const el = labelEls.get(a.id);
      if (!el) continue;
      proj.copy(a.v).project(camera);
      const vis = proj.z < 1 && Math.abs(proj.x) < 1.1 && Math.abs(proj.y) < 1.1;
      const from = Number(el.dataset.from ?? 0), to = Number(el.dataset.to ?? 1);
      const o2 = vis ? ss(from, from + 0.06, p) * (1 - ss(to - 0.06, to, p)) : 0;
      el.style.opacity = o2.toFixed(3);
      el.style.transform = `translate3d(${((proj.x + 1) / 2) * w}px, ${((1 - proj.y) / 2) * h}px, 0)`;
    }

    if (frames < 40) {
      const dt = now - lastT; lastT = now; frames++;
      if (frames > 5 && dt > 34) slow++;
      if (frames === 40 && slow > 18 && dpr > 1) { dpr = 1; renderer.setPixelRatio(1); resize(); }
    }
  }

  resize();
  raf = requestAnimationFrame(frame);

  return {
    setProgress(p) { if (Math.abs(p - progress) > 1e-4) { progress = p; dirty = true; } },
    resize,
    setActive(on) { active = on; if (on) dirty = true; },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((obj) => {
        const m = obj as Mesh;
        m.geometry?.dispose();
        const mm = m.material as { dispose?: () => void } | undefined;
        mm?.dispose?.();
      });
      renderer.dispose();
    },
  };
}
