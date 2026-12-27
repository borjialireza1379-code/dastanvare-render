// v88 scene: table seen from above. Every frame is the average of N small renders with moved light, lens and shutter,
// which gives soft window shadows, real contact shade, motion blur and clean edges without any post tricks.
import * as THREE from "three";
import { COL, CAM, PRINTS, Print } from "./plan";
import { rng, skeleton } from "./hand";
import { SHEET } from "./times";
import { matte } from "./matte";
import { Baker, PRINT_BOX, paperRelief, printTexture, splashTexture, woodColour } from "./paint";
import { props } from "./props";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (x: number) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const outBack = (x: number) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;

export type Textures = { line1: THREE.Texture; line2: THREE.Texture; card: THREE.Texture };

export function makeScene(canvas: HTMLCanvasElement, W: number, H: number, tex: Textures) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  gl.setPixelRatio(1); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.BasicShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), bake = new Baker(gl);
  scene.background = new THREE.Color("#8a6a48");

  // soft room for the reflections on wet paint: one big window, a warm ceiling
  const room = new THREE.Scene(); room.background = new THREE.Color(0.32, 0.29, 0.26);
  const pane = (x: number, y: number, z: number, w: number, h: number, c: THREE.Color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  for (const [a, b] of [[-1, 1], [0.1, 1], [-1, 0], [0.1, 0]]) pane(-5 + a * 2.1, 5.4 + b * 1.4, 7.2 + b * 1.2, 1.9, 2.1, new THREE.Color(9, 8.6, 7.8));
  pane(6, -4, 8, 5, 5, new THREE.Color(1.1, 0.95, 0.8));
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(room, 0.02).texture; scene.environmentIntensity = 0.42;

  // lights: the key passes a window frame and leaves far above the table; the sky light samples the half dome
  const key = new THREE.DirectionalLight("#FFEDD2", 3.8), sky = new THREE.DirectionalLight("#F3F5FF", 1.65);
  const SM = W >= 1000 ? 2048 : 1536;
  for (const [l, near, far, s] of [[key, 60, 420, 118], [sky, 1, 260, 118]] as const) {
    l.castShadow = true; l.shadow.mapSize.set(SM, SM); const c = l.shadow.camera; c.near = near; c.far = far; c.left = -s; c.right = s; c.top = s; c.bottom = -s; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.06; l.shadow.radius = 2; scene.add(l, l.target);
  }
  const KD = new THREE.Vector3(-0.5, 0.56, 0.86).normalize(), U = new THREE.Vector3(0, 0, 1).cross(KD).normalize(), V = KD.clone().cross(U).normalize();
  const gobo = new THREE.Group(), ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  const bar = (w: number, h: number, x: number, y: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ghost); m.position.set(x, y, 0); m.castShadow = true; gobo.add(m); };
  bar(7, 400, 34, 0); bar(7, 400, -44, 0); bar(400, 6, 0, 52); bar(400, 6, 0, -38);
  gobo.position.copy(KD).multiplyScalar(150); gobo.lookAt(0, 0, 0); scene.add(gobo); const gobo0 = gobo.position.clone();

  // table + paper
  const flat = (w: number, h: number, mat: THREE.Material, z = 0, x = 0, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const wood = woodColour(bake, 1400, 2136); flat(190, 290, matte({ map: wood }, "wood"), -0.5);
  const grain = paperRelief(bake, 768);
  const relief = (scale: string, k: number) => (s: Parameters<THREE.Material["onBeforeCompile"]>[0]) => {
    s.uniforms.uG = { value: grain };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPg;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvPg=position.xy*${scale};`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vPg;uniform sampler2D uG;")
      .replace("#include <color_fragment>", "#include <color_fragment>\nvec4 pg=texture2D(uG,vPg);diffuseColor.rgb*=.955+.075*pg.b;")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\nnormal=normalize(normal-mat3(viewMatrix)*vec3((pg.rg-.5)*${k.toFixed(2)},0.));`); };
  const [PW, PH] = SHEET, sheet = new THREE.PlaneGeometry(PW, PH, 60, 80), sp = sheet.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = (sp.getX(i) / PW) * 2, y = (sp.getY(i) / PH) * 2; const c = (a: number, b: number) => Math.max(0, a * x + b * y - 1.72) ** 1.5; sp.setZ(i, c(1, -1) * 17 + c(-1, -1) * 8 + c(1, 1) * 5 + 0.12 * Math.sin(x * 3 + y * 2.3) ** 2); }
  sheet.computeVertexNormals();
  const paperMat = matte({ color: "#FBF6EC", side: THREE.DoubleSide }, "paper", relief("0.021", 0.75));
  const paper = new THREE.Mesh(sheet, paperMat); paper.position.set(0, 0, 0.02); paper.receiveShadow = paper.castShadow = true; scene.add(paper);

  // paint on paper
  const paintMat = (map: THREE.Texture, col: string, rot: number) => {
    const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.34, transparent: true, depthWrite: false, clearcoat: 0.5, clearcoatRoughness: 0.22 }), u = { uT: { value: map }, uR: { value: new THREE.Vector2(Math.cos(rot), Math.sin(rot)) }, uWet: { value: 0 }, uGrow: { value: 1 } };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPu;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPu=uv;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vPu;uniform sampler2D uT;uniform vec2 uR;uniform float uWet;uniform float uGrow;")
        .replace("#include <color_fragment>", `#include <color_fragment>\nvec4 pt=texture2D(uT,vPu);float th=pt.b/max(pt.a,.05);diffuseColor.a*=smoothstep(.12,.6,pt.a)*mix(.86,1.,smoothstep(.1,.35,th));diffuseColor.rgb*=mix(1.12,.80,smoothstep(.2,.95,th));
          vec2 hp=(vPu-.5)*${PRINT_BOX.s.toFixed(3)}+vec2(${PRINT_BOX.x.toFixed(3)},${PRINT_BOX.y.toFixed(3)}-.30);float far=length(hp*vec2(1.06,1.))/.80+(pt.b-.4)*.10;float open=uGrow*1.16;diffuseColor.a*=smoothstep(open,open-.045,far);float front=smoothstep(open-.17,open-.03,far)*(1.-uGrow);diffuseColor.rgb*=1.-.16*front;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.10*smoothstep(.34,.12,th));if(diffuseColor.a<.004)discard;`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(.5,.2,uWet);")
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nvec2 gr=(pt.rg-.5)*2.;gr=vec2(gr.x*uR.x-gr.y*uR.y,gr.x*uR.y+gr.y*uR.x);vec3 pn=mat3(viewMatrix)*vec3(-gr*1.05,0.);normal=normalize(normal+pn);")
        .replace("#include <clearcoat_normal_fragment_maps>", "#include <clearcoat_normal_fragment_maps>\nclearcoatNormal=normalize(clearcoatNormal+pn);"); };
    m.customProgramCacheKey = () => "paint"; return { m, u };
  };
  const extra = props(scene, bake, paintMat, tex, splashTexture);
  type Drop = { a: number; d0: number; d1: number; r: number; T: number; h: number };
  type Act = { p: Print; print: THREE.Mesh; wet: { value: number }; grow: { value: number }; drops: Drop[]; base: number };
  const acts: Act[] = PRINTS.map((p, i) => {
    const sk = skeleton(p.seed, p.age), g = new THREE.PlaneGeometry(PRINT_BOX.s, PRINT_BOX.s);
    const px = p.size > 30 ? 1280 : p.size > 18 ? 640 : 384, { m, u } = paintMat(printTexture(bake, sk, p.seed, p.dry, px, p.size > 30 ? 1.9 : p.size > 18 ? 1.25 : 1), COL[p.col], p.mirror ? -p.rot : p.rot);
    if (p.mirror) u.uR.value.set(Math.cos(p.rot), Math.sin(p.rot));
    const s = p.size, print = new THREE.Mesh(g, m); g.translate(PRINT_BOX.x, PRINT_BOX.y - 0.45, 0);
    if (p.mirror) { // mirrored prints: flip geometry and texture slope
      const a = g.attributes.position; for (let k = 0; k < a.count; k++) a.setX(k, -a.getX(k)); const ix = g.index!; for (let k = 0; k < ix.count; k += 3) { const q = ix.getX(k); ix.setX(k, ix.getX(k + 1)); ix.setX(k + 1, q); }
      const old = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { old.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace("vec2 gr=(pt.rg-.5)*2.;", "vec2 gr=(pt.rg-.5)*2.;gr.x=-gr.x;"); }; m.customProgramCacheKey = () => "paint-m";
    }
    print.position.set(p.x, p.y, 0.2 + i * 0.012); print.rotation.z = p.rot; print.scale.setScalar(s); print.receiveShadow = true; print.renderOrder = 10 + i; print.visible = false; scene.add(print);

    // a few drops jump off the print and stay as dots
    const q = rng(p.seed + 9), n = q() < 0.3 ? 1 : 0, drops = Array.from({ length: n }, () => { const a = q() * 6.283, d0 = p.size * 0.36, d1 = p.size * (0.56 + q() * 0.34); return { a, d0, d1, r: 0.12 + 0.2 * q() ** 2, T: 0.2 + q() * 0.16, h: 2 + q() * 3.5 }; });
    return { p, print, wet: u.uWet, grow: u.uGrow, drops, base: s };
  });
  const total = acts.reduce((a, b) => a + b.drops.length, 0), beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.15 }), total);
  beads.castShadow = beads.receiveShadow = true; beads.frustumCulled = false; scene.add(beads);
  { let k = 0; for (const a of acts) for (const _ of a.drops) beads.setColorAt(k++, new THREE.Color(COL[a.p.col])); }


  // one moment of all prints: the paint opens from the palm to the fingertips, swells a little, then settles and dries
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
  const pose = (t: number) => {
    let k = 0;
    for (const a of acts) {
      const { p } = a, len = p.size > 30 ? 0.6 : p.slow ? 0.44 : 0.28, u = (t - p.t + 0.07) / len;
      a.print.visible = u > 0;
      if (u > 0) { const g = 1 - (1 - clamp(u)) ** 2.6; a.grow.value = g; a.wet.value = 1 - smooth((t - p.t - 0.5) / 3); a.print.scale.setScalar(a.base * (0.93 + 0.07 * outBack(clamp(u / 1.25)))); }
      for (const d of a.drops) {
        const v = clamp((t - p.t) / d.T), land = smooth((t - p.t - d.T) / 0.09), r = lerp(d.d0, d.d1, 1 - (1 - v) ** 1.6), on = t > p.t;
        P3.set(p.x + Math.cos(d.a) * r, p.y + Math.sin(d.a) * r, 0.24 + d.h * 4 * v * (1 - v)); const w = d.r * (1 + 0.5 * land); S3.set(on ? w : 0, on ? w : 0, on ? lerp(d.r, d.r * 0.09, land) : 0);
        beads.setMatrixAt(k++, M.compose(P3, Q, S3));
      }
    }
    beads.instanceMatrix.needsUpdate = true;
  };

  const cam = new THREE.PerspectiveCamera(26, W / H, 20, 900), TAN = Math.tan(13 * Math.PI / 180);
  const slope = CAM.map((c, i) => [1, 2, 3, 4].map((q) => { const v = (n: number) => (q === 3 ? Math.log(CAM[n][q]) : CAM[n][q]); if (i === 0 || i === CAM.length - 1) return 0; const a = (v(i) - v(i - 1)) / (c[0] - CAM[i - 1][0]), b = (v(i + 1) - v(i)) / (CAM[i + 1][0] - c[0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }));
  const camAt = (t: number) => { let i = 1; while (i < CAM.length - 1 && CAM[i][0] < t) i++; const a = CAM[i - 1], b = CAM[i], h = b[0] - a[0], s = clamp((t - a[0]) / h), s2 = s * s, s3 = s2 * s;
    return [1, 2, 3, 4].map((q) => { const L = q === 3, y0 = L ? Math.log(a[q]) : a[q], y1 = L ? Math.log(b[q]) : b[q], v = (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * h * slope[i - 1][q - 1] + (3 * s2 - 2 * s3) * y1 + (s3 - s2) * h * slope[i][q - 1]; return L ? Math.exp(v) : v; }); };

  // accumulation
  const HF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const;
  const one = new THREE.WebGLRenderTarget(W, H, { ...HF, samples: 0 }), sum = new THREE.WebGLRenderTarget(W, H, { ...HF, depthBuffer: false });
  const VS = "varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const addM = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: "varying vec2 vU;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,vU).rgb,vec3(6.))*k,1.);}", uniforms: { t: { value: one.texture }, k: { value: 1 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, transparent: true });
  const endM = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { t: { value: sum.texture }, f: { value: 0 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } }, depthTest: false, fragmentShader: `varying vec2 vU;uniform sampler2D t;uniform float f;uniform vec2 px;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    vec3 film(vec3 x){x=max(vec3(0.),x);vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;return clamp(a/b,0.,1.);}
    void main(){vec3 c=texture2D(t,vU).rgb;vec3 n=(texture2D(t,vU+vec2(px.x,0.)).rgb+texture2D(t,vU-vec2(px.x,0.)).rgb+texture2D(t,vU+vec2(0.,px.y)).rgb+texture2D(t,vU-vec2(0.,px.y)).rgb)*.25;c+=(c-n)*.35;
      c*=1.18;c=mix(film(c),pow(1.-exp(-c*1.5),vec3(1.08)),.55);float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,1.14);
      vec2 q=vU-.5;c*=1.-.20*smoothstep(.35,.95,length(q*vec2(1.05,1.)*1.35));
      c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(vU*vec2(913.,1571.)+f)-.5)*.018;gl_FragColor=vec4(c,1.);}` });

  const R2 = (i: number): [number, number] => [(0.5 + i * 0.7548776662466927) % 1, (0.5 + i * 0.5698402909980532) % 1];
  return {
    gl, scene,
    draw(frame: number, fps: number, N = 16, only?: { cam?: number[] }) {
      gl.setRenderTarget(sum); gl.setClearColor(0, 1); gl.clear();
      for (let i = 0; i < N; i++) {
        const [a, b] = R2(i + 1), t = (frame + ((i + 0.5) / N - 0.5) * 0.5) / fps, [c, d] = R2(i * 5 + 3);
        pose(t); extra.update(t);
        gobo.position.copy(gobo0).addScaledVector(U, -5 + t * 0.55); // the sun wanders a little, the light never stands still
        const [x, y, hv, roll] = only?.cam ?? camAt(t), dist = hv / TAN;
        const r = Math.sqrt(a) * 0.05, ph = b * 6.2832, k = KD.clone().addScaledVector(U, Math.cos(ph) * r).addScaledVector(V, Math.sin(ph) * r).normalize();
        key.target.position.set(0, 0, 0); key.position.copy(k).multiplyScalar(300);
        // cosine half dome, stratified; pushed a little to the window side
        const sr = Math.sqrt((i + 0.5) / N) * 0.93, sa = i * 2.39996 + 0.4; const sx = Math.cos(sa) * sr, sy = Math.sin(sa) * sr;
        sky.position.set(sx, sy, Math.sqrt(1 - sr * sr) + 0.12).normalize().multiplyScalar(125);
        const lr2 = Math.sqrt(c) * extra.aperture(t), la = d * 6.2832, ox = Math.cos(la) * lr2, oy = Math.sin(la) * lr2, fz = extra.focus(t);
        cam.up.set(Math.sin((roll * Math.PI) / 180), Math.cos((roll * Math.PI) / 180), 0); cam.position.set(x + ox, y + oy, dist); cam.lookAt(x + ox * 0, y + oy * 0, fz);
        cam.setViewOffset(W, H, a - 0.5, b - 0.5, W, H); cam.updateProjectionMatrix();
        gl.setRenderTarget(one); gl.clear(); gl.render(scene, cam);
        addM.uniforms.k.value = 1 / N; gl.autoClear = false; bake.run(sum, addM); gl.autoClear = true;
      }
      endM.uniforms.f.value = (frame * 0.618) % 1; bake.run(null, endM);
    },
  };
}
