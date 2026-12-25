// Paper relief engine: every piece of paper has a real height (folds, crumple, torn edge), the whole picture is one height field,
// and one sun lights it with soft cast shadows, ambient occlusion and depth of field. WebGL2, no libraries.

export type Pt = [number, number];
/** plane z = a·x + b·y + c in picture pixels; a piece takes the lowest of its planes, which gives crisp paper folds */
export type Plane = [number, number, number];
export type Piece = {
  poly: Pt[];
  /** everything outside the polygon instead of inside (frames, walls with an opening) */
  inv?: boolean;
  z: number;
  planes?: Plane[];
  col: string;
  /** second tone for the cloudy colouring of the paper */
  col2?: string;
  /** colour of the torn fibres */
  core?: string;
  /** how ragged the outline is, and how wide the torn white rim, in px */
  rag?: number;
  torn?: number;
  /** crumple height and size of the facets */
  crumple?: number;
  facet?: number;
  /** the sheet rises from its edge: slope and maximum height (pleats, soft domes) */
  rise?: [number, number];
  /** fine fibre relief */
  grain?: number;
  /** false = throws no shadow (threads) */
  cast?: boolean;
  seed?: number;
  /** the frame the paper texture is glued to: origin, turn, scale. Moving pieces need it, or the texture swims. */
  at?: { o: Pt; a: number; s: number };
  /** true = carries print (words, icons) */
  print?: boolean;
};
/** a group of pieces that does not change is drawn once and kept */
export type Layer = Piece[] | { key: string; pieces: Piece[] };

const VS = `#version 300 es
in vec2 a; uniform vec4 box; uniform vec2 res; out vec2 p;
void main(){ p=mix(box.xy,box.zw,a); vec2 q=p/res*2.-1.; gl_Position=vec4(q.x,-q.y,0.,1.); }`;

const NOISE = `
uint hu(uvec2 q){ q*=uvec2(1597334677u,3812015801u); uint n=(q.x^q.y)*1597334677u; n^=n>>15; n*=2246822519u; n^=n>>13; return n; }
float h1(vec2 i){ return float(hu(uvec2(ivec2(i)+ivec2(20000))))*(1./4294967295.); }
float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float fbm(vec2 p){ return .5*vn(p)+.27*vn(p*2.13+7.1)+.15*vn(p*4.31+3.7)+.08*vn(p*8.7+1.3); }`;

const PIECE = `#version 300 es
precision highp float; precision highp int;
in vec2 p; layout(location=0) out vec4 G; layout(location=1) out vec4 A;
uniform vec2 P[128]; uniform int N; uniform float inv; uniform vec3 pl[8]; uniform int NP;
uniform vec3 col,col2,core; uniform float z0,rag,torn,crA,crL,grain,seed; uniform vec2 rise; uniform vec4 loc; uniform float ls,flag;
${NOISE}
float sdPoly(vec2 q){
  float d=dot(q-P[0],q-P[0]),s=1.;
  for(int i=0,j=N-1;i<N;j=i,i++){
    vec2 e=P[j]-P[i],w=q-P[i]; vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b));
    bvec3 c=bvec3(q.y>=P[i].y,q.y<P[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s;
  }
  return s*sqrt(d);
}
/** flat triangles: crumpled paper. x height, y distance to the nearest crease */
vec2 tri(vec2 q){
  q=vec2(q.x+q.y*.57735,q.y*1.1547); vec2 i=floor(q),f=q-i; bool up=f.x+f.y<1.;
  float a=h1(i+vec2(1,0)),b=h1(i+vec2(0,1)),c=up?h1(i):h1(i+1.);
  vec3 w=up?vec3(f.x,f.y,1.-f.x-f.y):vec3(1.-f.y,1.-f.x,f.x+f.y-1.);
  return vec2(dot(w,vec3(a,b,c)),min(w.x,min(w.y,w.z)));
}
/** a fold in card is a narrow curve, not a knife edge */
float smn(float a,float b){ float h=max(4.-abs(a-b),0.)/4.; return min(a,b)-h*h; }
void main(){
  vec2 s=vec2(seed*37.1,seed*91.7);
  float d=sdPoly(p); if(inv>.5) d=-d; vec2 l=vec2(loc.z*(p.x-loc.x)+loc.w*(p.y-loc.y),-loc.w*(p.x-loc.x)+loc.z*(p.y-loc.y))/ls;
  float e=(fbm(l/30.+s)-.5)*2.; float e2=vn(l/6.+s)-.5, e3=vn(l/2.4+s)-.5;
  d+=rag*ls*(e*1.25+e2*.6+e3*.16);
  if(d>0.) discard;
  float z=z0;
  if(NP>0){ z=1e5; for(int i=0;i<NP;i++) z=smn(z,dot(pl[i],vec3(p,1.))); }
  z+=(fbm(l/120.+s*1.9)-.5)*crA*4.;
  if(rise.y>0.){ float t=clamp(-d*rise.x/rise.y,0.,1.); z+=rise.y*(1.-(1.-t)*(1.-t))-rise.y; }
  // crumple, turned by the seed so no two pieces share their creases
  float an=seed*2.399; mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an));
  vec2 q=R*l/crL+s; q+=vec2(vn(q*.8+4.),vn(q*.8+9.))*.3;
  vec2 t1=tri(q),t2=tri(q*2.7+5.3);
  z+=crA*(t1.x-.5)*2.+crA*.34*(t2.x-.5)*2.;
  // fibres and pulp
  float bend=(vn(l/140.+s)-.5)*14.; vec2 f1=R*l+bend,f2=mat2(-.5,.866,-.866,-.5)*f1;
  float fib=vn(vec2(f1.x/17.,f1.y/2.6)+s)+vn(vec2(f2.x/14.,f2.y/2.3)+s*1.7);
  float pulp=vn(l/3.1+s)+.6*vn(l/1.5+s);
  z+=grain*(.2*(fib-1.)+.42*(pulp-.8));
  vec3 c=mix(col,col2,smoothstep(.3,.72,fbm(l/95.+s*1.3)));
  c*=1.+.05*(vn(l/7.+s)-.5)+.03*(fib-1.)*grain;
  c*=1.+.05*crA*.25*smoothstep(.05,0.,t1.y);
  float fl=vn(vec2(f2.x/9.,f2.y/1.5)+s*3.1); c*=1.-.09*smoothstep(.9,.99,fl)*grain;
  float ed=-d;
  if(torn>0.){
    float tw=torn*ls*(.25+1.5*vn(l/21.+s+3.)*(.55+.9*vn(l/5.5+s)));
    float k=smoothstep(tw+.6,tw-.6,ed);
    float rough=vn(l/2.2+s)+vn(l/4.7-s);
    c=mix(c,core*(.88+.16*rough*.8),k);
    z-=k*(1.1+1.9*(1.-clamp(ed/max(tw,.01),0.,1.)))-k*.55*(rough-1.);
  }
  z-=2.4*smoothstep(2.6,0.,ed);
  G=vec4(z,flag,0.,1.); A=vec4(c,1.);
}`;

/** copies a kept layer over what is there */
const COPY = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 p; layout(location=0) out vec4 G; layout(location=1) out vec4 A; uniform sampler2D H,C;
void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(C,i,0); if(c.a<.5) discard; A=c; G=texelFetch(H,i,0); }`;

/** soft shadow and ambient occlusion, one value per picture pixel */
const SHADE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec2 p; out vec4 O; uniform sampler2D H; uniform vec2 res; uniform float S; uniform vec3 sun; uniform float spread,top;
${NOISE}
vec2 hh(vec2 q){ return texelFetch(H,ivec2(clamp(vec2(q.x,res.y-q.y)*S,vec2(0),res*S-1.)),0).xy; }
void main(){
  float h=hh(p).x; vec2 dir=normalize(sun.xy); float tanE=sun.z/length(sun.xy),j=h1(floor(p)+17.);
  // the penumbra grows with the distance to the edge that casts it
  float sh=1.,t=1.5+j*1.5;
  for(int i=0;i<54;i++){ float ray=h+.6+t*tanE; if(ray>top) break; vec2 q=hh(p+dir*t); float o=(q.y>1.5?-900.:q.x)-ray; sh=min(sh,.5-.5*o/(spread*t+1.2)); if(sh<=0.) break; t*=1.085; t+=.9; }
  sh=clamp(sh,0.,1.); sh=sh*sh*(3.-2.*sh);
  float oc=0.,ws=0.,r0=h1(floor(p)+91.)*6.283;
  for(int i=0;i<8;i++){ float an=r0+float(i)*.7854; vec2 v=vec2(cos(an),sin(an));
    for(int k=0;k<4;k++){ float r=(k==0?4.:k==1?13.:k==2?34.:80.)*(.75+.5*fract(j+float(i)*.37)),w=k==0||k==3?.8:1.; oc+=w*clamp((hh(p+v*r).x-h)/r-.06,0.,1.1); ws+=w; } }
  O=vec4(sh,exp(-2.5*oc/ws),h,1.);
}`;

const LIGHT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec2 p; out vec4 O; uniform sampler2D H,A,D,Q; uniform vec2 res; uniform float S;
uniform vec3 sun; uniform vec3 keyC,ambC; uniform vec4 lamp; uniform vec3 lampC; uniform float mood;
${NOISE}
float hz(vec2 q){ return texelFetch(H,ivec2(clamp(vec2(q.x,res.y-q.y)*S,vec2(0),res*S-1.)),0).x; }
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
void main(){
  float e=1./S,h=hz(p);
  float a=hz(p+vec2(e,0))-h,b=h-hz(p-vec2(e,0)),c=hz(p+vec2(0,e))-h,d=h-hz(p-vec2(0,e));
  vec2 g=vec2(abs(a)<abs(b)?a:b,abs(c)<abs(d)?c:d)/e; g=clamp(g,-2.5,2.5);
  vec3 n=normalize(vec3(-g,1.));
  // shadow and occlusion come from the neighbours that lie at the same height
  vec2 sq=vec2(p.x,res.y-p.y)-.5,si=floor(sq),sf=sq-si,sa=vec2(0); float sw=0.;
  for(int y=-1;y<3;y++) for(int x=-1;x<3;x++){ vec2 o=vec2(x,y); vec3 v=texelFetch(Q,ivec2(clamp(si+o,vec2(0),res-1.)),0).xyz; vec2 k=max(1.8-abs(o-sf),0.); float w=k.x*k.y/(.05+abs(v.z-h)*abs(v.z-h)*.4)+1e-6; sa+=v.xy*w; sw+=w; }
  float sh=sa.x/sw,ao=sa.y/sw;
  // on the far wall the shadows are lifted, so the room stays quiet behind the hand
  sh=mix(sh,1.,.34*smoothstep(-40.,-72.,h));
  // one broad soft patch of daylight across the middle
  float q=dot(p-vec2(540.,820.),normalize(vec2(.83,-.56)));
  float patchL=smoothstep(-600.,-330.,q)*smoothstep(600.,300.,q);
  // under stress the light leaves the room and stays on the hand
  float far=smoothstep(-20.,-55.,h),dim=1.-mood*(.16+.34*far);
  float gob=mix(.5,1.,patchL)*dim;
  float fl=texelFetch(H,ivec2(gl_FragCoord.xy),0).y; vec4 dec=fl>.5&&fl<1.5?texture(D,vec2(p.x/res.x,p.y/res.y)):vec4(0);
  vec3 al=lin(texelFetch(A,ivec2(gl_FragCoord.xy),0).rgb);
  vec3 ink=lin(dec.rgb/max(dec.a,.001)); ink*=mix(vec3(1.),vec3(.22,.38,.72),patchL*smoothstep(.12,.04,dot(ink,vec3(.33)))); // dark print stays dark in the sun
  al=mix(al,ink,dec.a);
  float nl=max(dot(n,sun),0.)/sun.z;
  vec3 shC=pow(vec3(sh),vec3(.86,1.04,1.12)),aoC=pow(vec3(ao),vec3(.82,1.,1.06));
  float up=.72+.28*n.z-.10*n.y;
  // light that comes back from the lit paper around
  vec3 co=al*(ambC*mix(vec3(1.),vec3(.98,.80,.74),mood)*(1.-.22*mood*far)*aoC*up+keyC*shC*nl*gob+vec3(.10,.055,.035)*aoC*(1.-sh));
  // dark print is the KiJu navy: this light value leaves the lens pass as #273B57
  co=mix(co,vec3(.01805,.04074,.0874),dec.a*.94*smoothstep(.12,.04,dot(lin(dec.rgb/max(dec.a,.001)),vec3(.33))));
  // a soft glow that comes out of one spot of the picture and lights the paper around it
  float ld=length(p-lamp.xy)/lamp.z; co+=al*lampC*lamp.w*exp(-ld*ld*2.2)*aoC*smoothstep(-100.,-10.,h);
  O=vec4(co,h);
}`;

const POST = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec2 p; out vec4 O; uniform sampler2D L; uniform vec2 res; uniform float focus,mood; uniform vec3 cam;
${NOISE}
vec4 at(vec2 q){ return textureLod(L,vec2(q.x,res.y-q.y)/res,0.); }
float coc(float z){ return z<-30.?min(8.,(-30.-z)*.12):z>focus?min(2.2,(z-focus)*.05):0.; }
void main(){
  vec2 w0=cam.xy+(p-cam.xy)/cam.z; const vec2 t4=vec2(.25,-.25);
  vec4 m=at(w0); m.rgb=(at(w0+t4.xx).rgb+at(w0+t4.xy).rgb+at(w0+t4.yx).rgb+at(w0+t4.yy).rgb)*.25; float r=coc(m.a),sum=0.; vec3 c=vec3(0);
  float R=max(r,3.),a0=h1(floor(p)+3.)*6.283;
  if(r>=.3) for(int i=0;i<32;i++){ float k=(float(i)+.5)/32.,rr=sqrt(k)*R,an=float(i)*2.39996+a0; vec4 s=at(w0+vec2(cos(an),sin(an))*rr);
    // a sharp piece in front never smears into what lies behind it
    float rs=coc(s.a); float w=s.a>m.a+6.?smoothstep(rr-.8,rr+.3,rs):smoothstep(rr-.8,rr+.3,min(max(rs,.45),max(r,.45))); c+=s.rgb*w; sum+=w; }
  c=sum>.01?mix(m.rgb,c/sum,smoothstep(.2,1.,sum)):m.rgb;
  if(r<.3) c=m.rgb;
  vec2 u=vec2(w0.x,res.y-w0.y)/res;
  vec3 gl=textureLod(L,u,5.).rgb*.5+textureLod(L,u,6.5).rgb*.5; c+=max(gl-.5,0.)*.22;
  vec2 q=(p-vec2(540.,860.))/vec2(900.,1250.); c*=1.-(.26+.3*mood)*smoothstep(.35-.2*mood,1.25,dot(q,q));
  // soft shoulder, slight warmth in the lights and rose in the depths
  c=c*(1.+c*.12)/(1.+c*.30); c*=1.17;
  c=pow(max(c,0.),vec3(1./2.2)); float y=dot(c,vec3(.3,.59,.11)); c=mix(vec3(y),c,1.02); c=mix(c,c*c*(3.-2.*c),.2);
  c+=(h1(floor(p)+41.)-.5)*.016;
  O=vec4(c,1.);
}`;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export type Light = { sun?: [number, number, number]; key?: [number, number, number]; amb?: [number, number, number]; spread?: number; focus?: number; lamp?: [number, number, number, number]; lampCol?: [number, number, number]; /** 0 calm … 1 stress */ mood?: number; /** slow camera: centre and zoom */ cam?: [number, number, number] };

let gl: WebGL2RenderingContext | null = null;
let prog: Record<string, { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null }>;
type Buf = { h: WebGLTexture; a: WebGLTexture; f: WebGLFramebuffer };
let main: Buf, lit: { t: WebGLTexture; f: WebGLFramebuffer }, shade: { t: WebGLTexture; f: WebGLFramebuffer }, dec: WebGLTexture, size = "";
const kept = new Map<string, Buf>();

const texture = (g: WebGL2RenderingContext, f: number, w: number, h: number, filter: number, levels = 1) => {
  const t = g.createTexture()!; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, levels, f, w, h);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, levels > 1 ? g.LINEAR_MIPMAP_LINEAR : filter); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filter);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  return t;
};
const target = (g: WebGL2RenderingContext, ...ts: WebGLTexture[]) => {
  const f = g.createFramebuffer()!; g.bindFramebuffer(g.FRAMEBUFFER, f);
  ts.forEach((t, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, t, 0)); g.drawBuffers(ts.map((_, i) => g.COLOR_ATTACHMENT0 + i));
  return f;
};
const buffer = (g: WebGL2RenderingContext, w: number, h: number): Buf => { const a = texture(g, g.RG32F, w, h, g.NEAREST), b = texture(g, g.RGBA8, w, h, g.NEAREST); return { h: a, a: b, f: target(g, a, b) }; };

const init = (W: number, H: number, S: number) => {
  if (!gl) {
    const cv = document.createElement("canvas");
    gl = cv.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true, alpha: false })!;
    if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("no float targets");
    const g = gl, mk = (fs: string) => {
      const p = g.createProgram()!;
      for (const [t, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]] as const) { const s = g.createShader(t)!; g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) || "shader"); g.attachShader(p, s); }
      g.bindAttribLocation(p, 0, "a"); g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || "link");
      const m = new Map<string, WebGLUniformLocation | null>();
      return { p, u: (n: string) => { if (!m.has(n)) m.set(n, g.getUniformLocation(p, n)); return m.get(n)!; } };
    };
    prog = { piece: mk(PIECE), copy: mk(COPY), shade: mk(SHADE), light: mk(LIGHT), post: mk(POST) };
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  }
  if (size === `${W}x${H}x${S}`) return gl;
  size = `${W}x${H}x${S}`; kept.clear();
  const g = gl, w = W * S, h = H * S;
  g.canvas.width = W; g.canvas.height = H;
  main = buffer(g, w, h);
  const l = texture(g, g.RGBA16F, w, h, g.LINEAR, 9), q = texture(g, g.RGBA16F, W, H, g.NEAREST);
  lit = { t: l, f: target(g, l) }; shade = { t: q, f: target(g, q) }; dec = g.createTexture()!;
  return gl;
};

/** Draws the layers from back to front and lights them. decal = flat print (words, icons), shown only on pieces with print. */
export const renderRelief = (layers: Layer[], decal: HTMLCanvasElement, W: number, H: number, S: number, L: Light = {}): HTMLCanvasElement => {
  const g = init(W, H, S);
  const tiles = (fn: () => void, w: number, h: number) => { const n = 6; g.enable(g.SCISSOR_TEST); for (let i = 0; i < n; i++) { g.scissor(0, Math.floor((h * i) / n), w, Math.ceil(h / n) + 1); fn(); g.flush(); } g.disable(g.SCISSOR_TEST); };
  const bind = (n: number, t: WebGLTexture) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, t); };
  const quad = () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  const clear = () => { g.clearBufferfv(g.COLOR, 0, [-260, 0, 0, 1]); g.clearBufferfv(g.COLOR, 1, [1, 1, 1, 0]); };
  const pieces = (list: Piece[]) => {
    const { p, u } = prog.piece; g.useProgram(p); g.uniform2f(u("res"), W, H);
    for (const q of list) {
      if (q.poly.length > 128) throw new Error(`piece with ${q.poly.length} points`);
      const xs = q.poly.map((a) => a[0]), ys = q.poly.map((a) => a[1]), at = q.at ?? { o: [0, 0], a: 0, s: 1 }, m = 6 + (q.rag ?? 1) * 2.4 * at.s;
      const box = q.inv ? [0, 0, W, H] : [Math.max(0, Math.min(...xs) - m), Math.max(0, Math.min(...ys) - m), Math.min(W, Math.max(...xs) + m), Math.min(H, Math.max(...ys) + m)];
      if (box[2] <= box[0] || box[3] <= box[1]) continue;
      g.uniform4f(u("box"), box[0], box[1], box[2], box[3]);
      g.uniform2fv(u("P"), new Float32Array(q.poly.flat())); g.uniform1i(u("N"), q.poly.length); g.uniform1f(u("inv"), q.inv ? 1 : 0);
      const pl = q.planes ?? []; g.uniform1i(u("NP"), pl.length); if (pl.length) g.uniform3fv(u("pl"), new Float32Array(pl.flat()));
      g.uniform3fv(u("col"), rgb(q.col)); g.uniform3fv(u("col2"), rgb(q.col2 ?? q.col)); g.uniform3fv(u("core"), rgb(q.core ?? "#fbf3ea"));
      g.uniform1f(u("z0"), q.z); g.uniform1f(u("flag"), q.cast === false ? 2 : q.print ? 1 : 0); g.uniform1f(u("rag"), q.rag ?? 0.7); g.uniform1f(u("torn"), q.torn ?? 0);
      g.uniform1f(u("crA"), q.crumple ?? 1.2); g.uniform1f(u("crL"), q.facet ?? 80); g.uniform1f(u("grain"), q.grain ?? 1); g.uniform1f(u("seed"), q.seed ?? 0.37);
      g.uniform2f(u("rise"), ...(q.rise ?? [0, 0])); g.uniform4f(u("loc"), at.o[0], at.o[1], Math.cos(at.a), Math.sin(at.a)); g.uniform1f(u("ls"), at.s);
      if (q.inv || q.poly.length > 40) tiles(quad, W * S, H * S); else quad();
    }
  };
  g.viewport(0, 0, W * S, H * S);
  // 1. heights and colours
  for (const l of layers) if (!Array.isArray(l) && !kept.has(l.key)) { const b = buffer(g, W * S, H * S); clear(); pieces(l.pieces); kept.set(l.key, b); }
  g.bindFramebuffer(g.FRAMEBUFFER, main.f); clear();
  for (const l of layers) {
    if (Array.isArray(l)) { pieces(l); continue; }
    const b = kept.get(l.key)!, { p, u } = prog.copy; g.useProgram(p); bind(0, b.h); bind(1, b.a);
    g.uniform1i(u("H"), 0); g.uniform1i(u("C"), 1); g.uniform2f(u("res"), W, H); g.uniform4f(u("box"), 0, 0, W, H); quad();
  }
  // 2. shadow and occlusion
  const s = L.sun ?? [-0.6, -0.56, 0.72], n = Math.hypot(...s);
  bind(0, main.h); g.bindFramebuffer(g.FRAMEBUFFER, shade.f); g.viewport(0, 0, W, H); let { p, u } = prog.shade; g.useProgram(p);
  g.uniform1i(u("H"), 0); g.uniform2f(u("res"), W, H); g.uniform1f(u("S"), S); g.uniform4f(u("box"), 0, 0, W, H); g.uniform3f(u("sun"), s[0] / n, s[1] / n, s[2] / n); g.uniform1f(u("spread"), L.spread ?? 0.34); g.uniform1f(u("top"), 190);
  tiles(quad, W, H);
  // 3. light
  bind(2, dec); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, decal);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  bind(3, shade.t); bind(1, main.a);
  g.bindFramebuffer(g.FRAMEBUFFER, lit.f); g.viewport(0, 0, W * S, H * S); ({ p, u } = prog.light); g.useProgram(p);
  g.uniform1i(u("H"), 0); g.uniform1i(u("A"), 1); g.uniform1i(u("D"), 2); g.uniform1i(u("Q"), 3); g.uniform2f(u("res"), W, H); g.uniform1f(u("S"), S); g.uniform4f(u("box"), 0, 0, W, H);
  g.uniform3f(u("sun"), s[0] / n, s[1] / n, s[2] / n); g.uniform1f(u("mood"), L.mood ?? 0);
  g.uniform3fv(u("keyC"), L.key ?? [0.9, 0.81, 0.75]); g.uniform3fv(u("ambC"), L.amb ?? [0.4, 0.375, 0.375]); g.uniform4f(u("lamp"), ...(L.lamp ?? [0, 0, 1, 0])); g.uniform3fv(u("lampC"), L.lampCol ?? [1, 0.34, 0.1]);
  tiles(quad, W * S, H * S);
  // 4. lens
  bind(0, lit.t); g.generateMipmap(g.TEXTURE_2D);
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); ({ p, u } = prog.post); g.useProgram(p);
  g.uniform1i(u("L"), 0); g.uniform2f(u("res"), W, H); g.uniform4f(u("box"), 0, 0, W, H); g.uniform1f(u("focus"), L.focus ?? 135); g.uniform3f(u("cam"), ...(L.cam ?? [540, 820, 1])); g.uniform1f(u("mood"), L.mood ?? 0);
  tiles(quad, W, H);
  g.finish();
  const err = g.getError(); if (err) throw new Error(`gl error ${err}`);
  return g.canvas as HTMLCanvasElement;
};