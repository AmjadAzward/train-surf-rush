import { ImageBitmapLoader, RepeatWrapping, Texture } from "three";
import sky from "./maps/clouds.jpg";
import metal from "./maps/metal_plate_02.jpg";
import gravel from "./maps/gravel_stones.jpg";
import foliage from "./maps/leafy_grass.jpg";
import bricks from "./maps/brick_wall_001.jpg";

// Bitmap decoding also works in the OffscreenCanvas menu worker.
export const maps = {
  skyPhoto: { value: new Texture() },
  metalPhoto: { value: new Texture() },
  gravelPhoto: { value: new Texture() },
  grassPhoto: { value: new Texture() },
  brickPhoto: { value: new Texture() },
};
const sources = {
  skyPhoto: sky,
  metalPhoto: metal,
  gravelPhoto: gravel,
  grassPhoto: foliage,
  brickPhoto: bricks,
};
let disposed = false;
export let mapsLoaded: Promise<void>;
export function loadMaps() {
  mapsLoaded = decodeMaps().catch(() => {
    /* Keep procedural surfaces if bitmap decoding fails. */
  });
}
async function decodeMaps() {
  const loader = new ImageBitmapLoader();
  await Promise.all(
    (Object.keys(sources) as (keyof typeof sources)[]).map(async (key) => {
      const texture = maps[key].value;
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.anisotropy = key === "metalPhoto" ? 4 : 1;
      const bitmap = await loader.loadAsync(sources[key]);
      if (disposed) {
        bitmap.close();
        return;
      }
      texture.image = bitmap;
      texture.needsUpdate = true;
    }),
  );
}
export function disposeMaps() {
  disposed = true;
  for (const { value } of Object.values(maps)) {
    (value.image as ImageBitmap | null)?.close();
    value.dispose();
  }
}
