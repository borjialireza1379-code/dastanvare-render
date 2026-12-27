import * as THREE from "three";
import type { Textures } from "./scene";

/** the two text lines (black on white, used as ink mask) and the logo card */
export async function loadTextures(url: (f: string) => string): Promise<Textures> {
  const one = async (f: string, srgb: boolean) => { const t = await new THREE.TextureLoader().loadAsync(url(f)); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t; };
  const [line1, line2, card] = await Promise.all([one("zeile1.png", false), one("zeile2.png", false), one("karte.png", true)]);
  return { line1, line2, card };
}
