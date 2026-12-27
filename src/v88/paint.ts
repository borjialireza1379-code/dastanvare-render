// v88 paint: bakes prints, splashes, wood and paper on the GPU once, then the materials only read the textures.
// Print texture: RG = slope of the paint relief, B = paint thickness, A = coverage.
import * as THREE from "three";
import { Skel } from "./hand";

export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float ridge(vec2 p){float a=.55,s=0.;for(int i=0;i<4;i++){float n=1.-abs(vn(p)*2.-1.);s+=a*n*n;p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
`;
const VS = `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;

export class Baker {
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private scene = new THREE.Scene();
  constructor(private r: THREE.WebGLRenderer) { this.quad.frustumCulled = false; this.scene.add(this.quad); }
  run(target: THREE.WebGLRenderTarget | null, mat: THREE.ShaderMaterial) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); }
  private mats = new Map<string, THREE.ShaderMaterial>();
  target(w: number, h: number, float = false, mips = !float, wrap: THREE.Wrapping = THREE.ClampToEdgeWrapping) {
    return new THREE.WebGLRenderTarget(w, h, { type: float ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, wrapS: wrap, wrapT: wrap, generateMipmaps: mips, minFilter: mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, anisotropy: mips ? 4 : 1 });
  }
  /** height field shader (writes r = height, g = coverage) → slope texture */
  relief(w: number, h: number, frag: string, uniforms: Record<string, THREE.IUniform>, bump: number, wrap?: THREE.Wrapping): THREE.Texture {
    const a = this.target(w, h, true), b = this.target(w, h, false, true, wrap);
    const m1 = this.mats.get(frag) ?? new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: `precision highp float;varying vec2 vU;${NOISE}${frag}`, uniforms: { ...uniforms }, depthTest: false });
    for (const k in uniforms) m1.uniforms[k].value = uniforms[k].value; this.mats.set(frag, m1);
    const m2 = this.mats.get("slope") ?? new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { t: { value: a.texture }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, k: { value: bump } }, depthTest: false,
      fragmentShader: `precision highp float;varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec2 c=texture2D(t,vU).rg;
        float dx=texture2D(t,vU+vec2(px.x,0.)).r-texture2D(t,vU-vec2(px.x,0.)).r,dy=texture2D(t,vU+vec2(0.,px.y)).r-texture2D(t,vU-vec2(0.,px.y)).r;
        gl_FragColor=vec4(clamp(vec2(dx,dy)*k*.5+.5,0.,1.),clamp(c.r,0.,1.),c.g);}` });
    this.mats.set("slope", m2); m2.uniforms.t.value = a.texture; m2.uniforms.px.value.set(1 / w, 1 / h); m2.uniforms.k.value = bump;
    this.run(a, m1); this.run(b, m2); a.dispose();
    return b.texture;
  }
  colour(w: number, h: number, frag: string): THREE.Texture {
    const b = this.target(w, h), m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: `precision highp float;varying vec2 vU;${NOISE}${frag}`, depthTest: false });
    this.run(b, m); m.dispose(); return b.texture;
  }
}

/** window of the print texture in hand units */
export const PRINT_BOX = { x: 0.07, y: 0.5, s: 1.16 };

export function printTexture(b: Baker, sk: Skel, seed: number, dry: number, size: number, fs = 1): THREE.Texture {
  const all = [...sk.segs, ...sk.palm], N = all.length, J = sk.joints.filter((_, i) => true);
  const seg = all.map((s) => new THREE.Vector4(s.a[0], s.a[1], s.b[0], s.b[1])), rad = all.map((s) => new THREE.Vector2(s.ra, s.rb));
  const jt = J.map((q) => new THREE.Vector4(q.x, q.y, q.dx, q.dy)), jr = J.map((q) => q.r);
  return b.relief(size, size, `
    uniform vec4 seg[${N}];uniform vec2 rad[${N}];uniform vec4 jt[${J.length}];uniform float jr[${J.length}];uniform float seed,dry,fs;
    float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
    void main(){
      vec2 p=(vU-.5)*${PRINT_BOX.s.toFixed(3)}+vec2(${PRINT_BOX.x.toFixed(3)},${PRINT_BOX.y.toFixed(3)});
      vec2 q=p*fs+seed*3.17;
      vec2 w=vec2(fbm(q*16.),fbm(q*16.+9.))-.5; vec2 pp=p+w*.014/fs;
      float fin=9.,pal=9.;
      for(int i=0;i<${N};i++){vec2 a=seg[i].xy,ba=seg[i].zw-a,pa=pp-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float r=mix(rad[i].x,rad[i].y,h);
        float d=length(pa-ba*h)-r*(i<${sk.segs.length}?.86:.9); if(i<${sk.segs.length})fin=smin(fin,d,.012);else pal=smin(pal,d,.06);}
      float d=smin(fin,pal,.026);
      d+=(fbm(q*42.)-.5)*.011/fs;
      // where skin does not touch: finger joints, the hollow of the palm, the big palm lines
      float gap=0.;
      for(int i=0;i<${J.length};i++){vec2 e=pp-jt[i].xy;float al=dot(e,jt[i].zw),la=dot(e,vec2(jt[i].w,-jt[i].z));
        float ln=smoothstep(.0085,.002,abs(al+sin(la*70.+seed)*.0025))*smoothstep(jr[i]*1.2,jr[i]*.75,abs(la));
        float am=h21(vec2(float(i),seed));gap=max(gap,ln*step(.42,am)*smoothstep(.70-am*.22,.77-am*.22,fbm(q*24.+float(i)*4.)+.1));}
      vec2 c=(p-vec2(.0,.32))/vec2(.095,.115);
      float hv=1.05-length(c)*(1.+1.2*h21(vec2(seed,3.)))+(fbm(q*15.)-.5)*2.1+(fbm(q*47.)-.5)*1.1;float hollow=smoothstep(.50,.62,hv)*step(.3,h21(vec2(seed,8.)));
      float l1=abs(length(p-vec2(.23,.18))-.19),l2=abs(length(p-vec2(-.02,.62))-.205),l3=abs(length(p-vec2(-.06,.66))-.3);
      float lines=max(smoothstep(.0055,.001,l1)*step(p.x,.13),max(smoothstep(.005,.001,l2),smoothstep(.0045,.001,l3)))*smoothstep(.42,.62,fbm(q*19.+3.))*smoothstep(0.,-.03,pal);
      float bare=smoothstep(.65-dry*.1,.75-dry*.1,fbm(q*vec2(11.,9.)+31.))*smoothstep(.44,.6,fbm(mat2(.8,.6,-.6,.8)*q*58.+w*4.)+dry*.1);
      float ink=smoothstep(.0035,-.0035,d); ink*=1.-max(max(gap*.92,hollow),max(lines*.8,bare));
      // relief: a bead of paint pushed out at the rim, suction veins inside
      float rim=exp(-pow((d*fs+.0085)/.0062,2.)),inn=smoothstep(-.006,-.03,d*fs);
      float vein=ridge(q*vec2(27.,24.)+w*2.6),fine=ridge(q*62.+w*3.);
      float th=.3+rim*(.5+.35*fbm(q*22.))+inn*(vein*.42+fine*.13-.12)+(fbm(q*9.)-.5)*.2;
      // a few drops around the hand
      float drops=0.;vec2 g=floor(q*9.),f=fract(q*9.);float rnd=h21(g+.7);
      if(rnd>.93){vec2 o=.3+.4*vec2(h21(g+1.3),h21(g+2.9));float R=.05+.12*h21(g+4.4);float dd=length(f-o)-R;float near=smoothstep(.17,.03,d*fs);if(near>.4&&h21(g+6.1)>.45){drops=smoothstep(.02,-.02,dd);th=mix(th,.45+.4*exp(-pow((dd+.05)/.04,2.)),drops);}}
      ink=max(ink,drops);
      float edge=smoothstep(.5,.485,max(abs(vU.x-.5),abs(vU.y-.5)));
      gl_FragColor=vec4(th*mix(.0,1.,ink),ink*edge,0.,1.);}`,
  { seg: { value: seg }, rad: { value: rad }, jt: { value: jt }, jr: { value: jr }, seed: { value: seed % 97 }, dry: { value: dry }, fs: { value: fs } }, size / 384 * 1.5 / fs);
}

export function splashTexture(b: Baker, seed: number, size = 256): THREE.Texture {
  return b.relief(size, size, `uniform float seed;void main(){vec2 p=(vU-.5)*2.;vec2 q=p+seed*2.3;float a=atan(p.y,p.x),r=length(p);
    float R=.34+.1*vn(vec2(a*1.6+seed,seed))+.16*pow(vn(vec2(cos(a),sin(a))*3.2+seed),4.)*2.;float d=r-R;
    for(int i=0;i<9;i++){float k=float(i);float an=k*2.399+seed,di=.5+.42*h21(vec2(k,seed));float rr=.018+.06*pow(h21(vec2(seed,k)),3.);d=min(d,length(p-vec2(cos(an),sin(an))*di)-rr);}
    float ink=smoothstep(.012,-.012,d);float th=.35+.5*exp(-pow((d+.04)/.03,2.))+(fbm(q*6.)-.5)*.3;gl_FragColor=vec4(th*ink,ink,0.,1.);}`, { seed: { value: seed } }, 1.6);
}

export const woodColour = (b: Baker, w: number, h: number) => b.colour(w, h, `void main(){vec2 p=(vU-.5)*vec2(190.,290.);
  float pw=31.;float id=floor(p.x/pw+.31),fx=fract(p.x/pw+.31);float off=h21(vec2(id,4.))*90.;vec2 q=vec2(p.x+id*17.,p.y+off);
  float bend=(fbm(q*vec2(.05,.012))-.5)*18.+(fbm(q*vec2(.2,.03))-.5)*3.;
  float ring=sin((q.x+bend)*1.15+fbm(q*vec2(.12,.02))*9.)*.5+.5;
  float fib=fbm(q*vec2(5.5,.14)),pore=smoothstep(.66,.8,vn(q*vec2(9.,.35)))*.55+smoothstep(.7,.85,vn(q*vec2(17.,.6)))*.35;
  vec3 a=vec3(.80,.60,.40),c=vec3(.66,.455,.275);vec3 col=mix(a,c,ring*.42+fib*.5-.1);col*=1.-pore*.24;
  col*=.93+.14*h21(vec2(id,9.));col=mix(col,col*vec3(1.05,.97,.9),h21(vec2(id,2.)));
  col*=1.-.16*smoothstep(.55,.8,fbm(q*.035+5.));
  float seam=min(fx,1.-fx)*pw;col*=mix(.24,1.,smoothstep(.12,.42,seam));col*=1.+.07*smoothstep(1.3,.5,seam)*smoothstep(.3,.5,seam);
  gl_FragColor=vec4(pow(col,vec3(2.2)),1.);}`);

export const paperRelief = (b: Baker, s: number) => b.relief(s, s, `void main(){vec2 q=vU*60.;float t=fbm(q*2.2)*.55+vn(q*9.)*.25+ridge(q*vec2(3.,2.4))*.16;gl_FragColor=vec4(t,1.,0.,1.);}`, {}, 3.2, THREE.MirroredRepeatWrapping);
