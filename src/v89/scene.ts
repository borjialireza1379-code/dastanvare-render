// v89 gray-box: snow stage, forest, 2026 → 2027, rope and KIKO (proportions measured on kiko-referenz-alle.jpg). Pure three.js.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { DIGITS } from "./digits";
import { LOGO, LOGO_BOX } from "./logo";
import * as M from "./motion";

export type Look = "gray" | "color";
const PAL: Record<Look, Record<string, string>> = {
  gray: { sky: "#d2d2d2", snow: "#f2f2f2", digit: "#5c5c5c", tree: "#808080", trunk: "#5c5c5c", cap: "#c9c9c9", rope: "#3c3c3c", rope2: "#7a7a7a", kiko: "#dadada", scarf: "#5a5a5a", leafA: "#808080", leafB: "#e4e4e4", white: "#fbfbfb", iris: "#2b2b2b", brow: "#3a3a3a", blush: "#8c8c8c", board: "#e6e6e6", post: "#6e6e6e" },
  color: { sky: "#f0dcc4", snow: "#f3f1f4", digit: "#eab23c", tree: "#48604f", trunk: "#4a382c", cap: "#e6e9ef", rope: "#9a7446", rope2: "#d0ab77", kiko: "#a6cf6e", scarf: "#4d419a", leafA: "#4f9140", leafB: "#ea9c3c", white: "#ffffff", iris: "#5a2f1c", brow: "#5b3521", blush: "#ee8f88", board: "#fffaf0", post: "#8a6442" },
};
const BOARD_GLOW = "#6b655c"; // keeps the sign light, so the green logo stands out as on white
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const rad = THREE.MathUtils.degToRad;
const rand = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---------------------------------------------------------------- helpers
const mesh = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, pos = [0, 0, 0], scale = [1, 1, 1], cast = true) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(pos[0], pos[1], pos[2]); o.scale.set(scale[0], scale[1], scale[2]); o.castShadow = cast; o.receiveShadow = true;
  p.add(o);
  return o;
};
// soft limb with round ends: quadratic curve a-c-b, radius r0 → r1, rebuilt every frame
class Limb {
  mesh: THREE.Mesh; pos: THREE.BufferAttribute; nor: THREE.BufferAttribute;
  static RING = 20; static BODY = 18; static CAP = 7;
  constructor(parent: THREE.Object3D, m: THREE.Material) {
    const rows = Limb.BODY + 2 * Limb.CAP, n = rows * (Limb.RING + 1), g = new THREE.BufferGeometry(), idx: number[] = [], w = Limb.RING + 1;
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3); this.nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < Limb.RING; i++) { const q = j * w + i; idx.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); }
    g.setAttribute("position", this.pos); g.setAttribute("normal", this.nor); g.setIndex(idx);
    this.mesh = mesh(parent, g, m); this.mesh.frustumCulled = false;
  }
  set(a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) {
    const curve = new THREE.QuadraticBezierCurve3(a, c, b), rows = Limb.BODY + 2 * Limb.CAP, ref = new THREE.Vector3(0.13, 0.21, 1).normalize();
    let k = 0;
    for (let j = 0; j < rows; j++) {
      let u = 0, ph = 0, r = r0;
      if (j < Limb.CAP) ph = -Math.PI / 2 + (j / Limb.CAP) * (Math.PI / 2);
      else if (j >= rows - Limb.CAP) { u = 1; r = r1; ph = ((j - (rows - Limb.CAP) + 1) / Limb.CAP) * (Math.PI / 2); }
      else { u = (j - Limb.CAP) / (Limb.BODY - 1); r = M.lerp(r0, r1, u); }
      const p = curve.getPoint(u), t = curve.getTangent(u), x = ref.clone().addScaledVector(t, -ref.dot(t)).normalize(), y = t.clone().cross(x);
      p.addScaledVector(t, r * Math.sin(ph));
      for (let i = 0; i <= Limb.RING; i++) {
        const f = (i / Limb.RING) * Math.PI * 2, d = x.clone().multiplyScalar(Math.cos(f)).addScaledVector(y, Math.sin(f)), n = d.clone().multiplyScalar(Math.cos(ph)).addScaledVector(t, Math.sin(ph));
        this.pos.setXYZ(k, p.x + d.x * r * Math.cos(ph), p.y + d.y * r * Math.cos(ph), p.z + d.z * r * Math.cos(ph)); this.nor.setXYZ(k, n.x, n.y, n.z);
        k++;
      }
    }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
  }
}

const digitGeo = (c: string) => {
  const sp = new THREE.ShapePath();
  for (const seg of DIGITS[c]) for (const s of seg) {
    const n = s.slice(1) as number[];
    if (s[0] === "M") sp.moveTo(n[0], n[1]); else if (s[0] === "L") sp.lineTo(n[0], n[1]); else sp.quadraticCurveTo(n[0], n[1], n[2], n[3]);
  }
  sp.subPaths.forEach((p) => p.closePath());
  const shapes = sp.toShapes();
  const raw = new THREE.ShapeGeometry(shapes); raw.computeBoundingBox();
  const h = raw.boundingBox!.max.y - raw.boundingBox!.min.y;
  const g = new THREE.ExtrudeGeometry(shapes, { depth: 0.2 * h, bevelEnabled: true, bevelThickness: 0.055 * h, bevelSize: 0.032 * h, bevelSegments: 6, curveSegments: 18 });
  g.computeBoundingBox();
  const bb = g.boundingBox!, sx = M.DIGIT_W / (bb.max.x - bb.min.x), sy = (1.02 * M.DIGIT_H) / (bb.max.y - bb.min.y);
  g.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -(bb.max.z + bb.min.z) / 2); g.scale(sx, sy, M.DIGIT_D / (bb.max.z - bb.min.z)); g.translate(0, -0.02, 0);
  g.computeVertexNormals();
  return g;
};

// ---------------------------------------------------------------- forest
const spruce = (sc: THREE.Object3D, x: number, z: number, h: number, seed: number, m: { tree: THREE.Material; trunk: THREE.Material; cap: THREE.Material }) => {
  const r = rand(seed), y0 = M.snowBase(x, z) - 0.1, tiers = 14, per = 12, n = tiers * per;
  mesh(sc, new THREE.CylinderGeometry(0.03 * h * 0.2, 0.022 * h, h * 0.88, 10), m.trunk, [x, y0 + h * 0.44, z]);
  mesh(sc, new THREE.ConeGeometry(0.02 * h, 0.15 * h, 9), m.tree, [x, y0 + h * 0.955, z]); mesh(sc, new THREE.ConeGeometry(0.013 * h, 0.07 * h, 9), m.cap, [x, y0 + h * 1.0, z]);
  const cone = new THREE.ConeGeometry(1, 1, 7, 3); cone.rotateZ(-Math.PI / 2); cone.translate(0.5, 0, 0); // base at the trunk, tip outwards
  const p = cone.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.55 * p.getX(i) ** 2); cone.computeVertexNormals();
  const br = new THREE.InstancedMesh(cone, m.tree, n), sn = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), m.cap, n * 2), T = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YZX");
  let i = 0, k = 0;
  for (let a = 0; a < tiers; a++) for (let b = 0; b < per; b++) {
    const u = (a + r() * 0.6) / tiers, len = h * 0.235 * (1 - u) ** 0.85 * (0.8 + r() * 0.35) + 0.1, y = y0 + h * (0.1 + 0.88 * u), f = (b / per) * 6.283 + a * 0.77 + r() * 0.35, tilt = 0.12 - 0.3 * (1 - u) + (r() - 0.5) * 0.12;
    q.setFromEuler(e.set(0, f, tilt));
    br.setMatrixAt(i++, T.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(len, 0.13 + len * 0.07, 0.12 + len * 0.17)));
    for (const s of [0.5, 0.8]) {
      const o = new THREE.Vector3(len * s, 0.085 + len * 0.05 * (1 - s) - 0.55 * s * s * (0.13 + len * 0.07) + 0.02, 0).applyQuaternion(q);
      sn.setMatrixAt(k++, T.compose(o.add(new THREE.Vector3(x, y, z)), q, new THREE.Vector3(len * (s === 0.5 ? 0.22 : 0.13), 0.035 + len * 0.022, (0.055 + len * 0.085) * (s === 0.5 ? 1 : 0.65))));
    }
  }
  br.castShadow = br.receiveShadow = sn.castShadow = sn.receiveShadow = true; br.frustumCulled = sn.frustumCulled = false;
  sc.add(br, sn);
};

// ---------------------------------------------------------------- wooden sign with the KiJu Home logo, behind the 20
const sign = (sc: THREE.Scene, look: Look, m: { board: THREE.Material; post: THREE.Material; cap: THREE.Material }) => {
  const g = new THREE.Group(), w = 1.56, h = 0.87, y = 2.06, X = -1.42;
  g.position.set(X, M.snowBase(X, -1.15) - 0.05, -1.15); g.rotation.y = 0.1; sc.add(g);
  for (const s of [-1, 1]) { // post below and above the board, nothing behind it (the software renderer on GitHub lets edges shine through)
    const low = y - h / 2 - 0.03, x = s * (w / 2 - 0.2);
    mesh(g, new RoundedBoxGeometry(0.11, low, 0.1, 3, 0.025), m.post, [x, low / 2, -0.02]); mesh(g, new RoundedBoxGeometry(0.11, 0.2, 0.1, 3, 0.025), m.post, [x, y + h / 2 + 0.12, -0.05]);
  }
  mesh(g, new RoundedBoxGeometry(w + 0.12, h + 0.12, 0.07, 3, 0.03), m.post, [0, y, 0]);
  mesh(g, new RoundedBoxGeometry(w, h, 0.05, 3, 0.015), m.board, [0, y, 0.025]).receiveShadow = false; // the logo stays clean, no shadows on it
  const k = (w - 0.18) / LOGO_BOX[0], l = new THREE.Group(); l.scale.set(k, -k, k); l.position.set(-(LOGO_BOX[0] * k) / 2, y + (LOGO_BOX[1] * k) / 2, 0.0505); g.add(l);
  const deco: THREE.Object3D[] = [l]; // logo and snow: left out in the layout picture
  new SVGLoader().parse(LOGO).paths.forEach((p, i) => {
    const c = p.color.clone(), lum = c.getHSL({ h: 0, s: 0, l: 0 }), gray = p.color.r > 0.95 && p.color.b > 0.95 ? "#e6e6e6" : lum.h < 0.15 ? "#8a8a8a" : "#5c5c5c", paint = new THREE.MeshLambertMaterial({ color: look === "gray" ? gray : c.r > 0.95 && c.b > 0.95 ? PAL.color.board : c, emissive: look === "color" && c.r > 0.95 && c.b > 0.95 ? BOARD_GLOW : "#000000", side: THREE.DoubleSide });
    for (const s of SVGLoader.createShapes(p)) { const o = mesh(l, new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false, curveSegments: 8 }), paint, [0, 0, i * 0.12], [1, 1, 1], false); o.receiveShadow = false; }
  });
  for (const [x, sx, sy] of [[-0.5, 0.36, 0.06], [-0.05, 0.42, 0.075], [0.45, 0.38, 0.06]]) deco.push(mesh(g, new THREE.SphereGeometry(1, 20, 12), m.cap, [x * 1.08, y + h / 2 + 0.065, 0], [sx * 1.08, sy, 0.085]));
  mesh(g, new THREE.SphereGeometry(1, 24, 12), m.cap, [0, 0, 0.02], [0.95, 0.12, 0.3]);
  return deco;
};

// ---------------------------------------------------------------- KIKO parts
const HEAD = [0.675, 0.575, 0.64], HEAD_Y = 1.445, NECK = 0.95;
const onHead = (az: number, el: number, k = 1) => new THREE.Vector3(HEAD[0] * k * Math.sin(rad(az)) * Math.cos(rad(el)), HEAD[1] * k * Math.sin(rad(el)), HEAD[2] * k * Math.cos(rad(az)) * Math.cos(rad(el)));
const face = (o: THREE.Object3D, az: number, el: number, k = 1) => {
  const p = onHead(az, el, k), n = new THREE.Vector3(p.x / HEAD[0] ** 2, p.y / HEAD[1] ** 2, p.z / HEAD[2] ** 2).normalize();
  o.position.copy(p); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(n, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)));
};
const leafGeo = (len: number, w: number) => {
  const nu = 26, nv = 14, pos: number[] = [], idx: number[] = [], row = 2 * nv;
  for (let j = 0; j <= nu; j++) {
    const u = j / nu, hw = w * 2.57 * u ** 0.75 * (1 - u) ** 0.62, th = 0.045 * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.5 + 0.004;
    for (let i = 0; i < row; i++) {
      const f = (i / row) * Math.PI * 2, x = Math.cos(f) * hw, groove = Math.sin(f) > 0 ? 0.03 * Math.exp(-((x / 0.035) ** 2)) * Math.sin(Math.PI * u) : 0;
      pos.push(x, u * len, Math.sin(f) * th - groove + 0.1 * u * u + 0.22 * (x * x) / (w + 0.01));
    }
  }
  for (let j = 0; j < nu; j++) for (let i = 0; i < row; i++) { const a = j * row + i, b = j * row + ((i + 1) % row); idx.push(a, b, a + row, b, b + row, a + row); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const tube = (pts: THREE.Vector3[], r: number, seg = 20) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8);
const round = (pts: THREE.Vector3[], r: number, seg = 20) => mergeGeometries([tube(pts, r, seg), ...[pts[0], pts[pts.length - 1]].map((p) => new THREE.SphereGeometry(r, 10, 8).translate(p.x, p.y, p.z))].map((g) => g.toNonIndexed()))!;

export const makeWorld = (canvas: HTMLCanvasElement, W: number, H: number, look: Look, plate = false) => {
  const C = PAL[look], lam = (c: string, o: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color: C[c], ...o });
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: true });
  gl.setPixelRatio(1); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(C.sky); sc.fog = new THREE.Fog(C.sky, 16.1, 37.6);
  const cam = new THREE.PerspectiveCamera(34, M.PLATE[0] / M.PLATE[1], 0.5, 80); cam.position.set(0.04, 2, 15.32); cam.lookAt(0.04, 2.57, 0);
  sc.add(new THREE.HemisphereLight("#ffffff", look === "gray" ? "#a5a5a5" : "#b9adb8", 1.5));
  const sun = new THREE.DirectionalLight(look === "gray" ? "#ffffff" : "#ffe2b8", 1.75); sun.position.set(6.5, 8.5, 5.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 10, bottom: -6, near: 1, far: 34 }); sc.add(sun);

  // forest
  const forest = new THREE.Group(); sc.add(forest);
  const tm = { tree: lam("tree"), trunk: lam("trunk"), cap: lam("cap") };
  ([[-3, -4, 9.8, 11], [3.1, -3.9, 9.5, 29], [-1.55, -8.5, 8, 5], [1.35, -8.2, 7.8, 17], [-4.1, -7, 9, 41], [4.2, -7.4, 9, 43], [-0.4, -13, 8.2, 61], [-3, -13.5, 9, 71], [2.7, -13.2, 8.8, 73], [0.9, -17, 9, 83], [-1.8, -18, 9.4, 89], [4.8, -15, 9.6, 97], [-5.2, -14.5, 9.6, 101]] as number[][]).forEach(([x, z, h, s]) => spruce(forest, x, z, h, s, tm));

  const deco = sign(sc, look, { board: lam("board", look === "color" ? { emissive: BOARD_GLOW } : {}), post: lam("post"), cap: lam("cap") });

  // snow: a grid that is fine near the numbers
  const NX = 220, NZ = 170, warp = (u: number, a: number, k: number) => Math.sign(u) * (Math.abs(u) * a * k + Math.abs(u) ** 3 * a * (1 - k)), gp: number[] = [], gi: number[] = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const z = warp((j / NZ) * 2 - 1, 21, 0.2) - 2 * (1 - j / NZ) ** 2, x = warp((i / NX) * 2 - 1, 16, 0.2); gp.push(x, M.snowBase(x, z), z); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const q = j * (NX + 1) + i; gi.push(q, q + NX + 1, q + 1, q + 1, q + NX + 1, q + NX + 2); }
  const ground = new THREE.BufferGeometry(); ground.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3)); ground.setIndex(gi);
  const base = Float32Array.from(gp), live: number[] = [];
  for (let k = 0; k < base.length; k += 3) if (Math.abs(base[k]) < 3.2 && Math.abs(base[k + 2]) < 1.8) live.push(k);
  mesh(sc, ground, lam("snow"), [0, 0, 0], [1, 1, 1], false);

  // numbers
  const dm = new THREE.MeshPhongMaterial({ color: C.digit, specular: look === "gray" ? "#5a5a5a" : "#8a6a2a", shininess: 40 }), caps = lam("cap"), pair = (chars: string, xs: number[], cap: boolean) => {
    const g = new THREE.Group(), cg = new THREE.Group(), cx = (xs[0] + xs[1]) / 2, r = rand(chars.charCodeAt(1) * 7 + 3);
    [...chars].forEach((c, i) => {
      mesh(g, digitGeo(c), dm, [xs[i] - cx, 0, 0]);
      if (cap) for (const [dx, w, dy] of [[-0.12, 0.145, -0.01], [0.024, 0.18, 0.008], [0.156, 0.12, -0.02]]) mesh(cg, new THREE.SphereGeometry(1, 16, 10), caps, [xs[i] - cx + dx + (r() - 0.5) * 0.02, M.DIGIT_H - 0.005 + dy, 0], [w, 0.045, 0.15]);
    });
    g.add(cg); g.position.x = cx; sc.add(g);
    return { g, cg };
  };
  const n20 = pair("20", [M.DX[0], M.DX[1]], true), n26 = pair("26", [M.DX[2], M.DX[3]], true), n27 = pair("27", [M.DX[2], M.DX[3]], false);

  // rope with a twist pattern that sticks to the hands
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const x2 = cv.getContext("2d")!; x2.fillStyle = C.rope2; x2.fillRect(0, 0, 64, 64); x2.strokeStyle = C.rope; x2.lineWidth = 13;
  for (let i = -1; i < 3; i++) { x2.beginPath(); x2.moveTo(i * 32 - 32, 80); x2.lineTo(i * 32 + 48, -16); x2.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const rope = mesh(sc, new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ map: tex })), knot = mesh(sc, new THREE.SphereGeometry(1, 16, 12), lam("rope2"), [0, 0, 0], [0.062, 0.062, 0.062]);
  const shade = mesh(sc, new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); shade.frustumCulled = false; // invisible copy of the rope on the snow, only for its shadow
  const knot2 = mesh(sc, new THREE.SphereGeometry(1, 16, 12), lam("rope2"), [0, 0, 0], [0.056, 0.056, 0.056]); // upper end, seen once the rope falls
  rope.frustumCulled = false; rope.castShadow = false; // the hanging part: no dark line across KIKO's face
  const ropeGeo = (pts: THREE.Vector3[]) => {
    const cu = new THREE.CatmullRomCurve3(pts); cu.arcLengthDivisions = 700;
    const len = cu.getLength(), g = new THREE.TubeGeometry(cu, 420, M.ROPE_R, 10), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len * 7, uv.getY(i) * 2);
    return g;
  };

  // KIKO
  const K = { skin: lam("kiko"), scarf: lam("scarf"), white: lam("white"), iris: lam("iris"), brow: lam("brow"), blush: lam("blush"), a: lam("leafA"), b: lam("leafB") };
  const root = new THREE.Group(), body = new THREE.Group(), headG = new THREE.Group(), skull = new THREE.Group();
  root.rotation.order = "YXZ"; headG.rotation.order = "YXZ"; sc.add(root); root.add(body); body.add(headG); headG.position.y = NECK; headG.add(skull); skull.position.y = HEAD_Y - NECK;
  const prof = new THREE.SplineCurve([[0.001, 0.12], [0.28, 0.135], [0.47, 0.24], [0.575, 0.44], [0.55, 0.65], [0.47, 0.83], [0.4, 1.02]].map((p) => new THREE.Vector2(p[0], p[1]))).getPoints(40);
  mesh(body, new THREE.LatheGeometry(prof, 48), K.skin);
  mesh(skull, new THREE.SphereGeometry(1, 56, 40), K.skin, [0, 0, 0], HEAD);
  const wrap = (R: number, r: number, h: number) => { const g = new THREE.TorusGeometry(R, r, 18, 64); g.rotateX(Math.PI / 2); g.scale(1, h / r, 0.97); return g; };
  mesh(body, wrap(0.495, 0.145, 0.135), K.scarf, [0, 0.9, 0]); mesh(body, wrap(0.5, 0.115, 0.075), K.scarf, [0, 0.975, 0]).rotation.z = 0.05;
  const tail = new THREE.Group(); tail.position.set(0.32, 0.98, 0.54); tail.rotation.y = 0.5; body.add(tail);
  mesh(tail, new RoundedBoxGeometry(0.29, 0.46, 0.09, 4, 0.04), K.scarf, [0, -0.19, 0.04]); mesh(tail, new RoundedBoxGeometry(0.31, 0.26, 0.13, 4, 0.055), K.scarf, [0, -0.06, 0.035]);

  const eye = [-1, 1].map((s) => {
    const g = new THREE.Group(), ball = new THREE.Group(), pupil = new THREE.Group(); face(g, s * 24.5, 2, 0.985); skull.add(g); g.add(ball); ball.add(pupil);
    mesh(ball, new THREE.SphereGeometry(1, 28, 20), K.white, [0, 0, 0], [0.127, 0.135, 0.05], false);
    mesh(pupil, new THREE.SphereGeometry(1, 24, 16), K.iris, [0, 0, 0.034], [0.09, 0.096, 0.028], false); mesh(pupil, new THREE.SphereGeometry(1, 12, 10), K.white, [0.032, 0.038, 0.058], [0.026, 0.026, 0.01], false);
    const shut = mesh(skull, round([-1, -0.5, 0, 0.5, 1].map((u) => onHead(s * 24.5 + u * 9.5, 1 + 5 * (1 - u * u), 1.012)), 0.02), K.brow, [0, 0, 0], [1, 1, 1], false);
    const blush = mesh(skull, new THREE.SphereGeometry(1, 20, 14), K.blush, [0, 0, 0], [0.09, 0.066, 0.02], false); face(blush, s * 41.5, -16, 0.995);
    const bg = new THREE.Group(); skull.add(bg); mesh(bg, round([-1, 0, 1].map((u) => new THREE.Vector3(u * 0.075, 0.022 * (1 - u * u), 0)), 0.021, 12), K.brow, [0, 0, 0], [1, 1, 1], false);
    return { ball, pupil, shut, bg, s };
  });
  const lips = mesh(skull, new THREE.BufferGeometry(), K.brow, [0, 0, 0], [1, 1, 1], false);
  const sprout = new THREE.Group(); sprout.position.y = HEAD[1] - 0.03; skull.add(sprout);
  mesh(sprout, new THREE.SphereGeometry(1, 16, 12), K.a, [0, 0.02, 0], [0.06, 0.05, 0.06]);
  const leaf = ([[1, K.a, 0.72, 0.235, 0.98], [-1, K.b, 0.78, 0.235, -0.62]] as [number, THREE.Material, number, number, number][]).map(([s, m, len, w, z]) => {
    const g = new THREE.Group(), rib = tube([0, 0.3, 0.6, 0.86].map((u) => new THREE.Vector3(0, u * len, 0.1 * u * u + 0.028)), 0.013, 14); sprout.add(g);
    mesh(g, leafGeo(len, w), m, [0, 0.13, 0]); mesh(g, rib, m, [0, 0.13, 0]); mesh(g, tube([new THREE.Vector3(0, -0.02, 0), new THREE.Vector3(0, 0.08, 0), new THREE.Vector3(0, 0.2, 0.006)], 0.03, 10), m);
    return { g, s, z };
  });
  const arms = [0, 1].map(() => ({ limb: new Limb(sc, K.skin), palm: mesh(sc, new THREE.SphereGeometry(1, 24, 18), K.skin), thumb: new Limb(sc, K.skin) })), legs = [0, 1].map(() => ({ limb: new Limb(sc, K.skin), shoe: mesh(sc, new THREE.SphereGeometry(1, 24, 18), K.skin) }));

  // snow bursts
  const total = M.BURSTS.reduce((a, b) => a + b.n, 0), flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lam("white"), total), sprites: { s: THREE.Sprite; b: M.Burst; r: number[] }[] = [];
  flakes.frustumCulled = false; flakes.castShadow = false; sc.add(flakes);
  const pc = document.createElement("canvas"); pc.width = pc.height = 128; const px = pc.getContext("2d")!, gr = px.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); px.fillStyle = gr; px.fillRect(0, 0, 128, 128);
  const pt = new THREE.CanvasTexture(pc);
  const seeds = M.BURSTS.map((b, k) => { const r = rand(1000 + k * 91); for (let i = 0; b.puff && i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false, fog: false })); sc.add(s); sprites.push({ s, b, r: [r(), r(), r(), r()] }); } return Array.from({ length: b.n }, () => [r(), r(), r(), r(), r()]); });

  const T = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const draw = (frame: number) => {
    const t = frame / M.FPS;
    if (!plate) { const v = M.view(t); cam.setViewOffset(M.PLATE[0], M.PLATE[1], v.x, v.y, v.w, v.h); }
    // snow
    const gpos = ground.attributes.position as THREE.BufferAttribute;
    for (const k of live) gpos.array[k + 1] = base[k + 1] + M.snowMove(base[k], base[k + 2], t);
    gpos.needsUpdate = true; ground.computeVertexNormals();
    // numbers
    n20.g.position.y = M.jolt20(t);
    n26.g.visible = t < M.HITS[3] + 0.5; n26.g.position.y = M.y26(t); n26.g.rotation.z = rad(M.roll26(t));
    const crushed = M.ss(M.LAND - 0.02, M.LAND + 0.06, t); n26.cg.scale.set(1 + 0.15 * crushed, 1, 1 + 0.2 * crushed); n26.cg.position.y = -0.02 * crushed; n26.cg.visible = t < M.HITS[0];
    n27.g.visible = t >= M.DROP0; n27.g.position.y = M.y27(t); n27.g.rotation.z = rad(M.roll27(t));

    // KIKO body
    const [rx, rz] = M.rootXZ(t), yaw = M.bodyYaw(t), sq = M.squash(t), wide = 1 / Math.sqrt(sq);
    root.position.set(rx, M.rootY(t), rz); root.rotation.set(rad(M.lean(t)), rad(yaw), rad(M.roll(t)));
    body.position.y = M.lift(t); body.scale.set(wide, sq, wide);
    const h = M.head(t); headG.rotation.set(rad(h.pitch), rad(h.yaw - yaw), rad(h.roll)); headG.scale.set(sq / wide, 1, sq / wide).lerp(new THREE.Vector3(1, 1, 1), 0.45);
    const [droop, sway] = M.leaves(frame);
    leaf.forEach((l) => { l.g.rotation.set(-0.3 + droop * 0.3, 0, l.z + l.s * droop * 0.85 + sway * 0.8); });
    tail.rotation.x = -droop * 0.5;
    const e = M.eyes(t), b = M.brow(t), m = M.mouth(t);
    for (const q of eye) {
      const closed = e.open < 0.28;
      q.ball.visible = !closed; q.shut.visible = closed; q.ball.scale.y = Math.max(0.3, e.open); q.pupil.position.set(e.x * 0.034, e.y * 0.034, 0); q.pupil.scale.y = 1 / Math.max(0.55, e.open) ** 0.5;
      face(q.bg, q.s * (24.5 - b.angry * 2), 24 + b.up * 5 - b.angry * 4, 1.0); q.bg.rotateZ(q.s * (b.angry * 0.42 - 0.12));
    }
    lips.geometry.dispose(); lips.geometry = round([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((u) => onHead(u * m.w, -15.5 + m.c * (u * u - 0.55), 1.008)), 0.021);
    root.updateMatrixWorld(true);

    // arms and hands
    const hx = M.hold(t), axis = V([Math.sin(rad(yaw)), 0, Math.cos(rad(yaw))]), side = V([Math.cos(rad(yaw)), 0, -Math.sin(rad(yaw))]);
    arms.forEach((a, i) => {
      const f = i as 0 | 1, s = f ? 1 : -1, sh = body.localToWorld(new THREE.Vector3(s * 0.43, 0.79, 0.1)), hd = V(M.hand(f, t)), len = sh.distanceTo(hd), slack = M.clamp((0.95 - len) / 0.5), g = M.grip(f, t);
      const c = sh.clone().lerp(hd, 0.5).addScaledVector(side, s * (0.06 + 0.2 * slack)).addScaledVector(up, -0.06 - 0.14 * slack), thin = M.clamp(1.06 - (len - 0.7) * 0.35, 0.8, 1.05);
      a.limb.set(sh, c, hd, 0.135 * thin, 0.14 * thin);
      const dir = hd.clone().sub(c).normalize(); a.palm.position.copy(hd); a.palm.scale.set(0.165, 0.165, 0.165);
      const r0 = hd.clone().addScaledVector(axis, 0.05).addScaledVector(side, -s * 0.1).addScaledVector(up, 0.05), r1 = V([hx[0], hd.y + 0.055, hx[1]]).addScaledVector(axis, 0.075).addScaledVector(side, s * 0.075);
      const f0 = hd.clone().addScaledVector(up, 0.08).addScaledVector(axis, 0.05), f1 = hd.clone().addScaledVector(up, 0.11).addScaledVector(axis, 0.13).addScaledVector(dir, 0.02);
      const p0 = f0.lerp(r0, g), p1 = f1.lerp(r1, g); a.thumb.set(p0, p0.clone().lerp(p1, 0.5).addScaledVector(axis, 0.07 * g), p1, 0.062, 0.055);
    });
    // legs
    legs.forEach((l, i) => {
      const f = i as 0 | 1, s = f ? 1 : -1, p = V(M.foot(f, t)), hy = yaw * 0.5, hip = body.localToWorld(new THREE.Vector3(0, 0.36, 0)).add(V([s * 0.24 * Math.cos(rad(hy)), 0, -s * 0.24 * Math.sin(rad(hy))])), an = p.clone().add(V([0, 0.165, 0]));
      l.limb.set(hip, hip.clone().lerp(an, 0.5), an, 0.175, 0.17);
      l.shoe.position.set(p.x + 0.045 * Math.sin(rad(hy)), p.y + 0.115, p.z + 0.045 * Math.cos(rad(hy))); l.shoe.scale.set(0.185, 0.118, 0.2); l.shoe.rotation.y = rad(hy);
    });

    // rope
    const end = M.ropePath(t).map(V);
    rope.geometry.dispose(); rope.geometry = ropeGeo(end); knot.position.copy(end[0]); knot2.position.copy(end[end.length - 1]);
    shade.geometry.dispose(); shade.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(M.ropeLaid(t).map(V)), 300, M.ROPE_R, 6);

    // bursts
    let k = 0;
    M.BURSTS.forEach((bu, j) => seeds[j].forEach((r) => {
      const d = t - bu.t, a = r[0] * Math.PI * 2, x0 = bu.x + (r[1] * 2 - 1) * bu.w, z0 = bu.z + Math.sin(a) * 0.2;
      let sz = 0; const p = new THREE.Vector3(0, -50, 0);
      if (d > 0 && d < 1.4) {
        const out = bu.v * (0.35 + r[2] * 0.65), vx = (x0 - bu.x) * 1.4 * out + Math.cos(a) * 0.3 * out, vz = Math.sin(a) * 0.55 * out + 0.25 * out, vy = out * (0.9 + r[3] * 1.1);
        p.set(x0 + vx * d, bu.y + vy * d - 5.2 * d * d, z0 + vz * d); sz = (0.012 + 0.03 * r[4] ** 2) * (1 - M.ss(0.9, 1.4, d));
        const g = M.snowH(p.x, p.z, t); if (p.y < g) p.y = g;
      }
      flakes.setMatrixAt(k++, T.compose(p, Q0, new THREE.Vector3(sz, sz, sz)));
    }));
    flakes.instanceMatrix.needsUpdate = true;
    for (const { s, b: bu, r } of sprites) {
      const d = t - bu.t, on = d > 0 && d < 0.8; s.visible = on; if (!on) continue;
      const q = 1 - Math.exp(-d * 5), x = (r[0] * 2 - 1), size = bu.puff * (0.35 + 0.75 * q) * (0.6 + r[1] * 0.5);
      s.position.set(Math.min(bu.x + x * (bu.w + 0.45 * q * bu.puff), bu.t === M.DROP1 ? M.EDGE - 0.25 : 9), bu.y + 0.02 + q * (0.08 + 0.26 * r[2]) * bu.puff, bu.z + 0.6 + 0.3 * r[3]); s.scale.set(size, size * 0.8, 1); (s.material as THREE.SpriteMaterial).opacity = 0.6 * (1 - M.ss(0.08, 0.8, d)) * M.ss(0, 0.05, d);
    }
    gl.render(sc, cam);
  };
  return { draw, sc, cam, gl, parts: { root, n20, n26, n27, forest, rope, knot, ground, deco: [...deco, n20.cg, n26.cg], kiko: [root, ...arms.flatMap((a) => [a.limb.mesh, a.palm, a.thumb.mesh]), ...legs.flatMap((l) => [l.limb.mesh, l.shoe])] as THREE.Object3D[] } };
};
