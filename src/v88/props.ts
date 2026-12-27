// v88 props: paint pots (every one its own form and size), brushes, tape, splashes, paper stars, the two lines of text and the logo card.
import * as THREE from "three";
import { COL } from "./plan";
import { rng } from "./hand";
import type { Baker } from "./paint";
import type { Textures } from "./scene";

type PaintMat = (map: THREE.Texture, col: string, rot: number) => { m: THREE.MeshPhysicalMaterial; u: { uWet: { value: number } } };
const clamp = (x: number) => Math.max(0, Math.min(1, x)), ease = (x: number) => 1 - (1 - clamp(x)) ** 4, sm = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
import { CARD, LAST, TEXT1, TEXT2 } from "./times";

export function props(scene: THREE.Scene, bake: Baker, paintMat: PaintMat, tex: Textures, splash: (b: Baker, seed: number, size?: number) => THREE.Texture) {
  const r = rng(88), add = (g: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; (p ?? scene).add(o); return o; };
  const lathe = (pts: [number, number][], n = 72) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(pts.length * 7), n); g.rotateX(Math.PI / 2); return g; };
  const liquid = (R: number, col: string, col2: string, seed: number) => {
    // paint surface: thick, with slow swirls, a raised edge and a finger-dip dent
    const n = 64, g = new THREE.CircleGeometry(R, 72, 0, Math.PI * 2), rg = new THREE.RingGeometry(0.001, R, 96, n), p = rg.attributes.position; g.dispose();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / R, y = p.getY(i) / R, q = Math.hypot(x, y), a = Math.atan2(y, x) + q * 4 + seed; p.setZ(i, R * (0.007 * Math.sin(a * 2 + q * 5) * (1 - q) + 0.05 * q ** 8 + 0.014 * Math.sin(x * 4.3 + seed) * Math.sin(y * 3.7 - seed) - 0.07 * Math.exp(-((x - 0.22) ** 2 + (y + 0.12) ** 2) * 9))); }
    rg.computeVertexNormals();
    const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.12 });
    m.onBeforeCompile = (s) => { s.uniforms.uB = { value: new THREE.Color(col2) }; s.uniforms.uP = { value: new THREE.Vector2(R, seed) };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vQ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvQ=position.xy;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vQ;uniform vec3 uB;uniform vec2 uP;")
        .replace("#include <color_fragment>", "#include <color_fragment>\n{vec2 q=vQ/uP.x;float l=length(q),a=atan(q.y,q.x)+l*5.+uP.y;vec2 w=vec2(cos(a),sin(a))*l;float s=sin(w.x*9.+sin(w.y*7.+uP.y)*1.6)*.5+.5;diffuseColor.rgb=mix(diffuseColor.rgb,uB,smoothstep(.86,1.,s)*.38*smoothstep(.95,.5,l));diffuseColor.rgb*=1.-.22*smoothstep(.86,1.,l);}"); };
    m.customProgramCacheKey = () => "liquid"; return add(rg, m);
  };
  const std = (c: string, rough = 0.5, metal = 0, coat = 0) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, metalness: metal, clearcoat: coat, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
  const drips = (g: THREE.Group, R: number, z: number, col: string, n: number) => { const m = std(col, 0.22, 0, 0.6); for (let i = 0; i < n; i++) { const a = r() * 6.28, s = 0.35 + r() * 0.5, l = 0.8 + r() * 2.4; const b = add(new THREE.SphereGeometry(1, 18, 14), m, g); b.position.set(Math.cos(a) * R, Math.sin(a) * R, z); b.scale.set(s * 1.25, s * 0.8, s * 0.5); b.rotation.z = a; const d = add(new THREE.CapsuleGeometry(s * 0.42, l, 6, 12), m, g); d.position.set(Math.cos(a) * (R + 0.22), Math.sin(a) * (R + 0.22), z - l * 0.55); d.rotation.x = Math.PI / 2; } };
  const pot = (x: number, y: number, build: (g: THREE.Group) => void, rot = 0) => { const g = new THREE.Group(); g.position.set(x, y, -0.45); g.rotation.z = rot; scene.add(g); build(g); return g; };
  const inside = (g: THREE.Group, R: number, z: number, c: string, c2: string, sd: number) => { const l = liquid(R, c, c2, sd); l.position.z = z; g.add(l); };

  // only three pots, every one its own form and size, all clear of the paper
  // wide ceramic bowl, orange, slightly out of round
  pot(-32, -89.5, (g) => { add(lathe([[0, 0], [7, 0.1], [11.5, 3.4], [13.6, 7.2], [14, 7.9], [13.3, 8], [12.3, 6.5], [9, 2.4], [0, 1.2]]), std("#F6F1E6", 0.28, 0, 0.7), g); inside(g, 12.35, 6.2, COL.orange, "#FFD071", 1); drips(g, 13.5, 7.9, COL.orange, 4); g.scale.set(1.04, 0.97, 1); });
  // old tin can, leaf green
  pot(34, 87.5, (g) => { const p: [number, number][] = [[0, 0], [7.2, 0]]; for (let i = 0; i < 9; i++) p.push([7.3 + (i % 2) * 0.22, 1.2 + i * 1.15]); p.push([7.4, 12], [7.7, 12.4], [7.3, 12.6], [7, 12]); add(lathe(p), std("#C9CCCB", 0.34, 0.85), g); const s = add(new THREE.CylinderGeometry(6.95, 6.95, 11, 60, 1, true), std("#9da2a0", 0.4, 0.7), g); s.rotation.x = Math.PI / 2; s.position.z = 6.4; inside(g, 6.95, 9.4, COL.leaf, "#8CC63F", 2.2); drips(g, 7.55, 12.4, COL.leaf, 3); });
  // small wooden bowl, light green
  pot(36, -88, (g) => { add(lathe([[0, 0], [4.8, 0], [8.2, 2.4], [9.3, 5.4], [9.5, 6], [8.7, 6.1], [7.7, 4.4], [5, 1.6], [0, 1]]), std("#A8703F", 0.55), g); inside(g, 8.15, 4.9, COL.green, "#D9EFA2", 4.4); drips(g, 9, 6, COL.green, 2); g.scale.set(0.98, 1.05, 1); });

  // brushes and crayons
  const brush = (x: number, y: number, rot: number, len: number, w: number, wood: string, col: string) => { const g = new THREE.Group(); g.position.set(x, y, w * 0.9); g.rotation.z = rot; scene.add(g);
    const along = (pts: [number, number][], m: THREE.Material) => { const q = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([a, b]) => new THREE.Vector2(a * w, b))).getPoints(40), 28); add(q, m, g); };
    along([[0.01, -len], [0.34, -len + 0.4], [0.5, -len * 0.6], [0.78, -len * 0.25], [0.62, 0]], std(wood, 0.35, 0, 0.7)); along([[0.64, 0], [0.7, 0.3], [0.66, 0.7], [0.74, 1.2], [0.8, 3.2]], std("#C8B27A", 0.28, 0.9)); along([[0.8, 3.1], [1.05, 4.6], [0.95, 6.2], [0.5, 7.5], [0.02, 8.3]], std(col, 0.3, 0, 0.4)); };
  brush(-10, 85.5, -1.5, 34, 1.15, "#C98A4B", COL.sun);
  // tape, torn a little at both ends
  const tape = (x: number, y: number, rot: number, w: number, col: string) => { const g = new THREE.PlaneGeometry(w, 4.6, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) > w / 2 - 0.01) p.setX(i, p.getX(i) + (r() - 0.5) * 0.9); const o = add(g, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, transparent: true, opacity: 0.86 }), undefined); o.position.set(x, y, 0.75); o.rotation.z = rot; o.castShadow = false; o.renderOrder = 5; };
  tape(-46, 72.5, 0.8, 14, "#EFC469"); tape(46.5, 72, -0.76, 12.5, "#EFC469");

  // old splashes on table and paper edge
  const spl = (x: number, y: number, s: number, c: string, sd: number, z: number, wet = 0.35) => { const { m, u } = paintMat(splash(bake, sd), c, sd); const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.position.set(x, y, z); o.rotation.z = sd; o.scale.setScalar(s); o.receiveShadow = true; o.renderOrder = 4; u.uWet.value = wet; scene.add(o); };
  spl(6, -84, 2.4, COL.orange, 3.1, -0.47, 0.6); void spl;

  // shapes for the few bits of cut paper
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 + Math.PI / 2, q = i % 2 ? 0.46 : 1; i ? star.lineTo(Math.cos(a) * q, Math.sin(a) * q) : star.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  const sg = new THREE.ShapeGeometry(star), dg = new THREE.CircleGeometry(1, 28);

  // text: ink on the paper, uncovered by a soft edge that runs from left to right
  const line = (map: THREE.Texture, y: number, w: number, order: number) => { const im = map.image as { width: number; height: number }, h = (w * im.height) / im.width, u = { value: 0 };
    const m = new THREE.MeshStandardMaterial({ color: "#0A2350", roughness: 1, envMapIntensity: 0.25, transparent: true, depthWrite: false });
    m.onBeforeCompile = (s) => { s.uniforms.uM = { value: map }; s.uniforms.uK = u; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vT;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvT=uv;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vT;uniform sampler2D uM;uniform float uK;").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.a*=(1.-texture2D(uM,vT).r)*smoothstep(0.,.10,uK*1.12-vT.x)*.97;"); };
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(0, y, 1.0); o.receiveShadow = true; o.renderOrder = order; scene.add(o); return { o, u }; };
  const l1 = line(tex.line1, 64.5, 82, 90), l2 = line(tex.line2, -57, 76, 91);

  // last sheet with the logo
  const [cw, ch, cy] = LAST, cg = new THREE.PlaneGeometry(cw, ch, 40, 50), cp = cg.attributes.position; for (let q = 0; q < cp.count; q++) { const x = cp.getX(q) / cw * 2, y = cp.getY(q) / ch * 2; cp.setZ(q, 5 * Math.max(0, x - y - 1.72) ** 1.5 * 2 + 4 * Math.max(0, y - x - 1.76) ** 1.5 * 2); } cg.computeVertexNormals();
  const card = new THREE.Group(), cardM = new THREE.MeshStandardMaterial({ map: tex.card, roughness: 0.9, side: THREE.DoubleSide }), face = add(cg, cardM, card);
  // the tone curve lifts mid tones, so the logo colours go in deeper and come out as the brand colours
  cardM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb=pow(diffuseColor.rgb,mix(vec3(1.5,1.68,1.14),vec3(1.4,1.3,1.1),step(diffuseColor.g,.42)));"); }; face.position.z = 0.9; scene.add(card);

  // paper confetti for the finished number: falls slowly, lands around it
  const N = 12, bits = Array.from({ length: N }, (_, q) => { let x = 0, y = 0; do { x = (r() - 0.5) * 104; y = (r() - 0.5) * 186; } while (Math.abs(y) < 78 || Math.abs(x) > 24); return { x, y, t: 10.05 + r() * 1.1, T: 1.35 + r() * 0.7, s: q % 3 ? 0.8 + r() * 0.6 : 1.5 + r() * 0.8, star: q % 3 === 0, w: r() * 6.28, k: 2 + r() * 3, o: null as unknown as THREE.Mesh, c: ["#FFC02E", "#EC9318", "#8CC63F"][q % 3] }; });
  bits.forEach((q) => { q.o = add(q.star ? sg : dg, new THREE.MeshStandardMaterial({ color: q.c, roughness: 0.75, side: THREE.DoubleSide })); q.o.scale.setScalar(q.s); });

  return {
    update(t: number) {
      l1.u.value = sm((t - TEXT1) / 0.75); l1.o.visible = t > TEXT1; l2.u.value = sm((t - TEXT2) / 0.75); l2.o.visible = t > TEXT2;
      const k = (t - CARD) / 0.85; card.visible = k > 0;
      if (card.visible) { const d = 1 - ease(k); card.position.set(-5 * d, cy + 112 * d, 1.25); card.rotation.set(0, 0, 0.008 - 0.1 * d); }
      for (const q of bits) { const v = (t - q.t) / q.T; q.o.visible = v > 0; if (v <= 0) continue; const w = clamp(v), f = 1 - w; q.o.position.set(q.x + Math.sin(w * 7 + q.w) * 5 * f, q.y + 10 * f + Math.cos(w * 5 + q.w) * 3 * f, 0.35 + 170 * f ** 1.15); q.o.rotation.set(Math.sin(v * q.k * 3 + q.w) * 1.5 * f ** 0.5 * (w < 1 ? 1 : 0), Math.cos(v * q.k * 2.6 + q.w) * 1.5 * f ** 0.5 * (w < 1 ? 1 : 0), q.w + w * q.k); }
    },
    card,
    aperture: (t: number) => 1 + 0.4 * sm((t - CARD) / 0.6),
    focus: (t: number) => 0.5 + 1.5 * sm((t - CARD) / 0.5),
  };
}
