// Gray-box KiJu Home studio with two mannequins behind one desk, each turned 45° towards the other. Pure three.js.
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LOGO, LOGO_BOX } from "./data";
import { acting, DIM, looksAtCamera, Who } from "./motion";
import { CAMS, FPS, shotAt, V3 } from "./shots";

const v3 = (a: V3 | number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const mat = (g: number, side: THREE.Side = THREE.FrontSide) => new THREE.MeshLambertMaterial({ color: new THREE.Color().setRGB(g, g, g, THREE.SRGBColorSpace), side });
const lit = (g: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(g, g, g, THREE.SRGBColorSpace) });
const rand = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const DESK_Y = 0.74, SEAT_X = 0.68, SEAT_Z = -0.56;

const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, pos: V3 = [0, 0, 0], scale: V3 = [1, 1, 1], cast = true) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(...pos); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = true;
  p.add(o);
  return o;
};
const box = (w: number, h: number, d: number, r = 0.012) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));

// ---------------------------------------------------------------- studio
const deskShape = (w: number, back: number, front: number, side: number) => {
  const s = new THREE.Shape(), r = 0.06; // drawn in x / -z
  s.moveTo(-w / 2 + r, -back); s.lineTo(w / 2 - r, -back); s.quadraticCurveTo(w / 2, -back, w / 2, -back - r);
  s.lineTo(w / 2, -side + r); s.quadraticCurveTo(w / 2, -side, w / 2 - r, -side - 0.01);
  s.quadraticCurveTo(0, -front * 2 + side, -w / 2 + r, -side - 0.01); s.quadraticCurveTo(-w / 2, -side, -w / 2, -side + r);
  s.lineTo(-w / 2, -back - r); s.quadraticCurveTo(-w / 2, -back, -w / 2 + r, -back);
  return s;
};
const slab = (s: THREE.Shape, y: number, h: number) => {
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 28 });
  g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  return g;
};
const olive = (seed: number) => {
  const g = new THREE.Group(), r = rand(seed), bark = mat(0.36);
  add(g, new THREE.CylinderGeometry(0.23, 0.19, 0.4, 28), mat(0.63), [0, 0.2, 0]);
  add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), mat(0.25), [0, 0.4, 0]);
  add(g, new THREE.CylinderGeometry(0.02, 0.035, 0.75, 10), bark, [0.01, 0.76, 0]).rotation.z = 0.05;
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat(0.47), 620), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (let i = 0; i < 620; i++) {
    const a = r() * 6.283, b = Math.acos(2 * r() - 1), d = 0.55 + 0.45 * Math.sqrt(r());
    const p = new THREE.Vector3(Math.sin(b) * Math.cos(a) * 0.4 * d, 1.42 + Math.cos(b) * 0.52 * d, Math.sin(b) * Math.sin(a) * 0.36 * d);
    if (i > 540) p.set(Math.cos(a) * 0.19 * d, 0.44 + r() * 0.12, Math.sin(a) * 0.19 * d);
    leaf.setMatrixAt(i, M.compose(p, Q.setFromEuler(E.set(r() * 3, r() * 6, r() * 3)), new THREE.Vector3(0.012, 0.036, 0.006)));
  }
  leaf.castShadow = leaf.receiveShadow = true;
  g.add(leaf);
  return g;
};
const studio = (sc: THREE.Scene) => {
  add(sc, new THREE.PlaneGeometry(16, 12), mat(0.5), [0, 0, 1], [1, 1, 1], false).rotation.x = -Math.PI / 2;
  add(sc, new THREE.PlaneGeometry(14, 4.5), mat(0.55), [0, 2.2, -2.62], [1, 1, 1], false);
  // centre wall with a light seam around it, a shelf-like step below (as in the KiJu studio pictures)
  add(sc, box(3.18, 2.6, 0.04), lit(0.95), [0, 1.98, -2.52], [1, 1, 1], false);
  add(sc, box(3.06, 2.5, 0.1), mat(0.83), [0, 1.98, -2.47], [1, 1, 1], false);
  add(sc, box(3.3, 0.03, 0.3), lit(0.95), [0, 0.665, -2.36], [1, 1, 1], false);
  add(sc, box(3.4, 0.2, 0.42), mat(0.74), [0, 0.54, -2.32], [1, 1, 1], false);
  add(sc, box(7.4, 0.42, 0.75), mat(0.6), [0, 0.21, -2.2], [1, 1, 1], false);
  add(sc, box(7.4, 0.035, 0.8), mat(0.32), [0, 0.435, -2.2], [1, 1, 1], false);
  const r = rand(77);
  for (const s of [-1, 1]) {
    add(sc, box(0.5, 2.9, 0.16), mat(0.3), [s * 1.86, 1.9, -2.46], [1, 1, 1], false);
    // stone wall behind the trees
    const st = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0.72), 190), M = new THREE.Matrix4(), q = new THREE.Quaternion();
    let i = 0;
    for (let row = 0; row < 27; row++) for (let x = 2.12 + r() * 0.05; x < 3.9 && i < 190; ) {
      const w = 0.17 + r() * 0.22;
      st.setMatrixAt(i++, M.compose(new THREE.Vector3(s * (x + w / 2), 0.5 + row * 0.105, -2.5 + r() * 0.045), q, new THREE.Vector3(w - 0.012, 0.096, 0.12)));
      x += w;
    }
    st.count = i; st.receiveShadow = true;
    sc.add(st);
    const t = olive(s > 0 ? 31 : 87);
    t.position.set(s * 2.42, 0.45, -2.02);
    sc.add(t);
    add(sc, box(0.46, 0.03, 0.22), mat(0.62), [s * 1.86, 1.02, -2.28]);
    for (let b = 0; b < 4; b++) add(sc, box(0.034, 0.2 - b * 0.012, 0.14, 0.004), mat(0.86 - b * 0.12), [s * 1.86 - 0.1 + b * 0.042, 1.135 - b * 0.006, -2.28]);
  }
  // logo relief
  const logo = new THREE.Group(), lm = mat(0.42, THREE.DoubleSide);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">${LOGO.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
  for (const p of new SVGLoader().parse(svg).paths) for (const s of SVGLoader.createShapes(p)) logo.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 9, bevelEnabled: false, curveSegments: 6 }), lm));
  const k = 1.62 / LOGO_BOX[0];
  logo.scale.set(k, -k, k);
  logo.position.set(-0.81, 2.27, -2.415);
  sc.add(logo);
  // desk: white body, two bands, light wood top; nothing stands on it
  add(sc, slab(deskShape(2.98, -0.28, 0.4, 0.22), 0.02, DESK_Y - 0.06), mat(0.86));
  add(sc, slab(deskShape(2.995, -0.28, 0.408, 0.226), 0.4, 0.17), mat(0.52));
  add(sc, slab(deskShape(2.996, -0.28, 0.409, 0.227), 0.355, 0.03), mat(0.66));
  add(sc, slab(deskShape(3.08, -0.34, 0.45, 0.27), DESK_Y - 0.045, 0.045), mat(0.74));
};

// ---------------------------------------------------------------- mannequins
type Look = { tall: number; wide: number; cloth: number; skin: number; hair: number; long: boolean };
const LOOK: Record<Who, Look> = {
  S: { tall: 1.06, wide: 1.12, cloth: 0.46, skin: 0.8, hair: 0.56, long: false },
  A: { tall: 1, wide: 0.92, cloth: 0.24, skin: 0.84, hair: 0.33, long: true },
};
const sph = new THREE.SphereGeometry(1, 28, 20), cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 6, 12);
const Y = new THREE.Vector3(0, 1, 0);
const bone = (o: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
  o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
};

// egg-shaped head in one surface (no seam between skull and jaw)
const headGeo = (chin: number) => {
  const g = new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.max(0, -y), k = 1 - (1 - chin) * d ** 1.7;
    p.setXYZ(i, x * 0.08 * k, y * 0.119, z * 0.098 * (1 - 0.3 * d ** 1.7) + 0.02 * d * d);
  }
  g.computeVertexNormals();
  return g;
};
// hair as one shell around the head: open at the face, falls to `end` (head-local height)
const hairGeo = (end: number, open: number, line: number, vol: number, fall: number) => {
  const nu = 56, nv = 44, pos: number[] = [], idx: number[] = [], ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j <= nv; j++) {
    const v = j / nv, th = Math.min(1, v / 0.4) * (Math.PI / 2), r = Math.sin(th), low = Math.max(0, (v - 0.4) / 0.6);
    const y0 = 0.118 + (0.126 + vol) * Math.cos(th) - low * (0.118 - end), o = open * ss(line, 1.35, th);
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, a = o + (2 * Math.PI - 2 * o) * u, front = Math.max(0, Math.cos(a)), drop = fall * ss(-0.02, -0.16, y0);
      const edge = 1 - 0.05 * ss(0.05, 0, Math.min(u, 1 - u)); // front edge curls in a little
      const x = Math.sin(a) * (0.089 + vol * 0.6) * r * edge * (1 + 0.1 * low * fall), z = Math.cos(a) * (0.105 + vol * 0.5) * r * edge * (1 + drop * (front > 0 ? 1.25 : 0.55)) - 0.004;
      pos.push(x, y0 + (fall ? 0 : 0.15 * low * Math.abs(Math.cos(a / 2))), z);
    }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};

const makeHand = (skin: THREE.Material, side: 1 | -1) => {
  const g = new THREE.Group(), fingers: THREE.Group[] = [];
  add(g, box(0.078, 0.028, 0.092, 0.013), skin, [0, 0, 0.046]);
  add(g, sph, skin, [0, 0, 0.004], [0.027, 0.018, 0.03]);
  [-0.0285, -0.0095, 0.0095, 0.0285].forEach((x, i) => {
    const f = new THREE.Group(), tip = new THREE.Group(), len = [0.03, 0.036, 0.034, 0.025][side > 0 ? 3 - i : i];
    f.position.set(x, 0, 0.09);
    add(f, cap(0.0088, len), skin, [0, 0, len / 2]).rotation.x = Math.PI / 2;
    tip.position.z = len;
    add(tip, cap(0.008, len * 0.8), skin, [0, 0, len * 0.42]).rotation.x = Math.PI / 2;
    f.add(tip); g.add(f); fingers.push(f, tip);
  });
  const th = new THREE.Group(); // thumb on the inner side: the left hand (+x) has it towards -x
  th.position.set(-side * 0.036, -0.004, 0.03); th.rotation.y = -side * 0.75;
  add(th, cap(0.0105, 0.055), skin, [0, 0, 0.034]).rotation.x = Math.PI / 2;
  g.add(th);
  return { g, set: (c: number) => fingers.forEach((f, i) => (f.rotation.x = c * (i % 2 ? 1.15 : 0.8))) };
};

const makePerson = (who: Who) => {
  const L = LOOK[who], root = new THREE.Group(), T = L.tall, W = L.wide;
  const cloth = mat(L.cloth), skin = mat(L.skin), hair = mat(L.hair), dark = mat(0.13), white = lit(0.93), rim = mat(who === "A" ? 0.1 : 0.2);
  const sx = who === "A" ? 1 : -1;
  root.position.set(sx * SEAT_X, 0, SEAT_Z);
  root.rotation.y = -sx * Math.PI / 4; // each chair is turned exactly 45° inwards
  // chair
  add(root, box(0.52, 0.5, 0.07, 0.03), mat(0.62), [0, 0.74, -0.27]);
  add(root, box(0.52, 0.08, 0.5, 0.03), mat(0.62), [0, 0.45, -0.03]);
  add(root, cyl, mat(0.3), [0, 0.22, -0.03], [0.03, 0.42, 0.03]);
  add(root, cyl, mat(0.3), [0, 0.02, -0.03], [0.25, 0.03, 0.25]);
  add(root, sph, mat(L.cloth * 0.8), [0, 0.56, 0], [0.19 * W, 0.12, 0.19]);
  for (const s of [-1, 1]) {
    const leg = add(root, cap(0.068, 0.36), mat(L.cloth * 0.8), [s * 0.1, 0.54, 0.2]);
    leg.rotation.x = Math.PI / 2;
    add(root, cap(0.05, 0.36), mat(L.cloth * 0.8), [s * 0.1, 0.27, 0.42]);
  }
  // torso, pivot at the hip
  const torso = new THREE.Group();
  torso.position.set(0, 0.55, 0);
  root.add(torso);
  const prof: [number, number][] = who === "S"
    ? [[0.001, -0.06], [0.15, -0.05], [0.168, 0.06], [0.17, 0.18], [0.178, 0.3], [0.186, 0.4], [0.17, 0.47], [0.125, 0.52], [0.075, 0.55], [0.058, 0.575]]
    : [[0.001, -0.06], [0.145, -0.05], [0.142, 0.06], [0.138, 0.16], [0.158, 0.3], [0.174, 0.4], [0.16, 0.465], [0.11, 0.515], [0.066, 0.545], [0.052, 0.575]];
  const spline = new THREE.CatmullRomCurve3(prof.map(([r, y]) => new THREE.Vector3(r, y * T, 0))).getPoints(40).map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y));
  add(torso, new THREE.LatheGeometry(spline, 40), cloth, [0, 0, 0], [1.13 * W, 1, 0.72]);
  const SH = 0.445 * T, SX = 0.192 * W;
  for (const s of [-1, 1]) {
    add(torso, sph, cloth, [s * SX * 0.94, SH + 0.002, 0], [0.064 * W, 0.062, 0.064]);
    const a = new THREE.Vector3(s * 0.035, 0.535 * T, -0.012), b = new THREE.Vector3(s * SX * 0.92, SH + 0.018, -0.004); // trapezius
    bone(add(torso, cap(0.05 * W, a.distanceTo(b)), cloth), a, b);
  }
  if (who === "S") { // polo collar
    const c = add(torso, new THREE.TorusGeometry(0.069, 0.013, 10, 28), mat(L.cloth * 0.85), [0, 0.568 * T, 0.004]);
    c.rotation.x = Math.PI / 2 + 0.18; c.scale.set(1, 1, 1.5);
  } else add(torso, cyl, cloth, [0, 0.59, 0.002], [0.051, 0.07, 0.051]);
  add(torso, cyl, who === "S" ? skin : cloth, [0, 0.595 * T, 0.004], [0.05 * W, 0.1, 0.05 * W]);
  // head, pivot at the top of the neck
  const head = new THREE.Group(), HY = (who === "S" ? 0.594 : 0.612) * T;
  head.position.set(0, HY, 0.012);
  torso.add(head);
  const hk = who === "S" ? 1.04 : 0.97;
  head.scale.setScalar(hk);
  add(head, headGeo(who === "S" ? 0.72 : 0.62), skin, [0, 0.112, 0]);
  add(head, sph, skin, [0, 0.089, 0.099], [0.0112, 0.011, 0.0125]);
  const nose = add(head, cap(0.0085, 0.032), skin, [0, 0.108, 0.093]); nose.rotation.x = -0.28;
  const eyes: THREE.Group[] = [], irises: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group();
    e.position.set(s * 0.031, 0.123, 0.079);
    add(e, sph, white, [0, 0, 0], [0.0135, 0.0095, 0.009], false);
    irises.push(add(e, sph, dark, [0, 0, 0.0065], [0.0058, 0.0062, 0.004], false));
    head.add(e); eyes.push(e);
    const b = add(head, cap(0.0036, 0.026), hair, [s * 0.032, 0.1465, 0.0855]); b.rotation.z = Math.PI / 2 + s * 0.12; b.rotation.y = -s * 0.25;
    add(head, sph, skin, [s * 0.08, 0.108, -0.006], [0.011, 0.026, 0.017]);
    // glasses: both hosts wear them
    const fr = add(head, who === "A" ? new THREE.TorusGeometry(0.0245, 0.0031, 8, 28) : new THREE.TorusGeometry(0.022, 0.0019, 8, 28), rim, [s * 0.0325, 0.12, 0.0985], [1.06, who === "A" ? 0.95 : 0.74, 1], false);
    fr.rotation.y = s * 0.14;
    const arm = add(head, box(0.0028, 0.0045, 0.092, 0.001), rim, [s * 0.0705, 0.125, 0.05], [1, 1, 1], false); arm.rotation.y = -s * 0.2;
  }
  add(head, box(0.016, 0.0036, 0.003, 0.001), rim, [0, 0.125, 0.1025], [1, 1, 1], false);
  const mouth = add(head, sph, dark, [0, 0.05, 0.0775], [0.02, 0.003, 0.006], false);
  const lip = add(head, sph, mat(L.skin * 0.8), [0, 0.0425, 0.0755], [0.0165, 0.0042, 0.006], false);
  const hm = mat(L.hair, THREE.DoubleSide);
  if (L.long) add(head, hairGeo(-0.33, 0.86, 0.62, 0.004, 0.75), hm);
  else {
    add(head, hairGeo(0.015, 1.2, 0.8, 0.002, 0), hm);
    const q = add(head, sph, hair, [0.004, 0.214, 0.036], [0.058, 0.022, 0.052]); q.rotation.x = 0.3;
  }
  // arms
  const UP = 0.275 * T, FO = 0.25 * T;
  const arms = ([1, -1] as const).map((s) => {
    const u = add(root, new THREE.CylinderGeometry(0.043 * W, 0.054 * W, UP, 16), cloth), f = add(root, new THREE.CylinderGeometry(0.029, 0.042 * W, FO, 16), cloth);
    const el = add(root, sph, cloth, [0, 0, 0], [0.043 * W, 0.043 * W, 0.043 * W]), sh = add(root, sph, cloth, [0, 0, 0], [0.055 * W, 0.055 * W, 0.055 * W]);
    const hand = makeHand(skin, s);
    hand.g.scale.setScalar(who === "S" ? 1.08 : 0.94);
    root.add(hand.g);
    return { s, u, f, el, sh, hand };
  });
  const act = acting()[who], M = new THREE.Matrix4(), X = new THREE.Vector3(), U = new THREE.Vector3(), Z = new THREE.Vector3();
  const partner = new THREE.Vector3(-sx * (SEAT_X - 0.06), 1.25, SEAT_Z + 0.06), ph = who === "A" ? 0 : 2.1;

  const update = (frame: number, cam: THREE.Vector3) => {
    const t = frame / FPS, talk = act.talk[frame], env = act.mouth[frame], nod = act.nod[frame];
    torso.rotation.set(0.13 + 0.018 * Math.sin(t * 0.61 + ph) + 0.02 * talk, 0.035 * Math.sin(t * 0.43 + ph), 0.012 * Math.sin(t * 0.37 + ph * 2));
    torso.scale.set(1, 1 + 0.004 * Math.sin(t * 1.5 + ph), 1);
    torso.updateMatrix();
    // gaze: partner in normal shots, the lens in the frontal ones; the head does two thirds, the eyes the rest
    const eye = new THREE.Vector3(0, HY + 0.12, 0.09).applyMatrix4(torso.matrix);
    root.updateMatrix();
    const inv = root.matrix.clone().invert(), toCam = looksAtCamera(who, frame);
    const d = (toCam ? cam.clone() : partner.clone()).applyMatrix4(inv).sub(eye);
    const yaw = Math.atan2(d.x, d.z), pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z));
    const away = toCam ? 0 : talk * 0.14 * Math.sin(t * 0.83 + ph) * Math.sin(t * 0.31 + 1 + ph);
    const hy = (toCam ? 0.86 : 0.66) * yaw + away, hx = pitch * 0.8 - 0.1 + 0.13 * nod + 0.03 * talk * Math.sin(t * 2.3 + ph) + 0.02 * Math.sin(t * 0.7 + ph);
    head.rotation.set(hx, hy - torso.rotation.y, 0.035 * Math.sin(t * 0.53 + ph) + (toCam ? 0 : sx * 0.03), "YXZ");
    const ey = Math.max(-0.6, Math.min(0.6, yaw - hy)), blink = (t * 0.29 + ph * 0.37) % 1 < 0.036 ? 0.12 : 1;
    irises.forEach((o) => o.position.set(Math.sin(ey) * 0.0095, -0.0005, 0.0065 - Math.abs(ey) * 0.002));
    eyes.forEach((e) => (e.scale.y = blink));
    // mouth: closed line, opens with the voice
    const o = Math.min(1, env * 1.05);
    mouth.scale.set(0.019 - 0.004 * o, 0.0021 + 0.0095 * o, 0.006); mouth.position.y = 0.0495 - 0.004 * o;
    lip.position.y = 0.0435 - 0.0125 * o;
    // arms: two-bone IK in body space
    for (const a of arms) {
      const q = frame * DIM + (a.s > 0 ? 0 : 10), H = act.hands, beat = talk * 0.012 * Math.sin(t * 5.2 + a.s + ph), up = Math.max(0, H[q + 1] - 0.79) * 6;
      const S0 = new THREE.Vector3(a.s * SX, SH, 0).applyMatrix4(torso.matrix);
      const W0 = new THREE.Vector3(H[q] * (0.9 + 0.1 * W), H[q + 1] + beat * Math.min(1, up), H[q + 2] + 0.01 * Math.min(1, up) * Math.sin(t * 1.9 + a.s));
      const dv = W0.clone().sub(S0), D = Math.min(dv.length(), (UP + FO) * 0.995);
      dv.normalize(); W0.copy(S0).addScaledVector(dv, D);
      const c = (UP * UP + D * D - FO * FO) / (2 * D), hgt = Math.sqrt(Math.max(0, UP * UP - c * c));
      const pole = new THREE.Vector3(a.s * 0.75, -0.8, -0.25).addScaledVector(dv, -new THREE.Vector3(a.s * 0.75, -0.8, -0.25).dot(dv)).normalize();
      const E0 = S0.clone().addScaledVector(dv, c).addScaledVector(pole, hgt);
      bone(a.u, E0, S0); a.u.rotateX(Math.PI); bone(a.f, E0, W0);
      a.el.position.copy(E0); a.sh.position.copy(S0);
      Z.set(H[q + 3], H[q + 4], H[q + 5]).normalize();
      U.set(H[q + 6], H[q + 7], H[q + 8]); U.addScaledVector(Z, -U.dot(Z)).normalize();
      X.crossVectors(U, Z);
      a.hand.g.quaternion.setFromRotationMatrix(M.makeBasis(X, U, Z));
      a.hand.g.position.copy(W0);
      a.hand.set(H[q + 9]);
    }
  };
  return { root, head, arms, update };
};

export const makeWorld = (canvas: HTMLCanvasElement, w: number, h: number) => {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(w, h, false);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const sc = new THREE.Scene();
  sc.background = new THREE.Color().setRGB(0.55, 0.55, 0.55, THREE.SRGBColorSpace);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x8c8c8c, 1.75));
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(-2.2, 4.4, 4.2); key.target.position.set(0, 0.8, -0.8);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.012; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -3.6, right: 3.6, top: 2.6, bottom: -2.4, near: 1, far: 10 });
  const back = new THREE.DirectionalLight(0xffffff, 0.75);
  back.position.set(2.5, 3.2, -2.6);
  sc.add(key, key.target, back);
  studio(sc);
  const people = { A: makePerson("A"), S: makePerson("S") };
  sc.add(people.A.root, people.S.root);
  const cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 30);
  const draw = (frame: number) => {
    const s = shotAt(frame), c = CAMS[s.setup], k = Math.min(1, (frame - s.from) / Math.max(200, s.to - s.from));
    const tgt = v3(c.tgt);
    cam.position.copy(v3(c.pos)).lerp(tgt, c.push * k); // one slow, constant push-in
    cam.fov = c.fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix();
    people.A.update(frame, cam.position); people.S.update(frame, cam.position);
    gl.render(sc, cam);
  };
  return { gl, sc, cam, people, draw };
};
