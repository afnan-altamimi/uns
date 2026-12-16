/// <reference lib="webworker" />
/**
 * Builds the terrain geometry off the main thread: decodes the DEM image with
 * createImageBitmap + OffscreenCanvas and returns transferable buffers.
 */
import { buildTerrain, transferables, type TerrainBuildInput } from './terrain-build';

type Req = Omit<TerrainBuildInput, 'pixels' | 'w' | 'h'> & { demUrl: string };

self.onmessage = async (e: MessageEvent<Req>) => {
  try {
    const { demUrl, ...rest } = e.data;
    const blob = await (await fetch(demUrl)).blob();
    const bmp = await createImageBitmap(blob);
    const cv = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = cv.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(bmp, 0, 0);
    const pixels = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
    const out = buildTerrain({ ...rest, pixels, w: bmp.width, h: bmp.height });
    bmp.close();
    (self as unknown as Worker).postMessage({ ok: true, out }, transferables(out));
  } catch (err) {
    (self as unknown as Worker).postMessage({ ok: false, error: String(err) });
  }
};
