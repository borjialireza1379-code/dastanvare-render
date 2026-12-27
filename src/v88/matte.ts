// Matte surfaces (paper, wood, logo strip, ink) cover most of the picture. They need no reflections, so the room light is a constant
// instead of a texture lookup: same look, far fewer steps per pixel on the render machines without a graphics card.
import * as THREE from "three";

type Shader = Parameters<THREE.Material["onBeforeCompile"]>[0];
const AMB = { value: new THREE.Vector3(0.29, 0.268, 0.243) };

export function matte(o: THREE.MeshLambertMaterialParameters, key: string, patch?: (s: Shader) => void) {
  const m = new THREE.MeshLambertMaterial(o);
  m.onBeforeCompile = (s) => {
    patch?.(s); s.uniforms.uAmb = AMB;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uAmb;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uAmb;");
  };
  m.customProgramCacheKey = () => `matte-${key}`;
  return m;
}
