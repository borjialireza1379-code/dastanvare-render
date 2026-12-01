import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, staticFile, useCurrentFrame } from "remotion";
import BD from "./borders.json";
import MG from "./mapgeo.json";
import {
  type An, BACK, CARDS, Captions, Card, Chip, DEFS, DeathPrint, EndFollow, HookTitle, IO, LAST, LIN, Leader, LicensePanel, Logo, type MCam, Medals, OUT, PANELS, Props,
  type Pt, S, SH, SW, Stamp, T_COLD, T_DOC0, T_10, Wd, T_DOCS, T_KILL, T_POISON, T_RUSH, T_DRAIN, T_GEORGE, T_HEAD, T_LEECH, T_LISTON, T_LOOK, T_MERC, T_PILES, T_POOR, T_SYPH, T_TIMES, T_WHITE, TOTAL, TheatrePanel,
  V61_FPS, V61_FRAMES, WHIP, World, camAt, cl, ramp, rnd, win, wob,
} from "./Video";

// v61 · map version (the user asked for it on the map, like the earlier videos): same narration, cards, panels and medals as the
// body-chart version, but the background is the satellite map (Virginia → London → Paris → Vienna, Almadén's mercury mine),
// and the patient's body chart lives in a small window on the right, still doing all its gags (leeches, blood level, wig, saw,
// cleaver, teeth, kidneys). Rendered as V61M-Silent (cloud-sync --file=MapVideo --export=V61M).
export const V61M_FPS = V61_FPS;
export const V61M_FRAMES = V61_FRAMES;
const BG = "#0E0805";

/* ---------- map ---------- */
type LL = [number, number];
const MAP_W = MG.W, MAP_H = MG.H;
const proj = (lon: number, lat: number): Pt => ({ x: (lon - MG.LON0) * MG.PPD, y: MG.YTOP - MG.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) });
const pl = (ll: LL) => proj(ll[0], ll[1]);
const C: Record<string, LL> = {
  mv: [-77.09, 38.71], london: [-0.13, 51.51], paris: [2.35, 48.86], vienna: [16.37, 48.21], almaden: [-4.84, 38.77], edinburgh: [-3.19, 55.95],
  ucl: [-0.134, 51.525], europe: [4, 48.5], atlantic: [-40, 42],
};
const mp = (c: string) => pl(C[c]);
const EU = BD.pts.europe as unknown as LL[];

/* ---------- the patient window + where the map's focus sits ---------- */
const winA = (t: number) => Math.max(win(t, S(2) + 0.1, T_POOR - 0.1, 0.35, 0.3), win(t, S(7) + 0.1, S(11) - 0.25, 0.35, 0.3), win(t, S(14) + 0.1, S(18) + 0.1, 0.35, 0.3));
const FOC = (t: number): Pt => { const w = winA(t); return { x: 540 - 130 * w, y: 955 - 110 * w }; };

/* ---------- camera ---------- */
type Key = MCam & { t: number; e: (u: number) => number };
const SFLOOR = SW / MAP_W;
const frame = (pts: Pt[], t: number, e: (u: number) => number, sMax: number, padX = 150): Key => {
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const sc = Math.max(SFLOOR, Math.min(sMax, (SW - 2 * padX) / Math.max(w, 1), 430 / Math.max(h, 1)));
  return { t, x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, s: sc, e };
};
const hold = (k: Key, t: number, z = 1.04): Key => ({ ...k, t, s: k.s * z, e: LIN });
const KEYS: Key[] = (() => {
  const P = (...cs: string[]) => cs.map(mp);
  const k: Key[] = [];
  const add = (...ks: Key[]) => k.push(...ks);
  const wide = (t: number, e = IO) => frame(P("mv", "vienna", "edinburgh", "almaden"), t, e, 0.4, 40);
  const w0: Key = { t: 0, x: pl([-6, 48.5]).x, y: pl([-6, 48.5]).y, s: 0.86, e: LIN }; // hook: Europe close enough that the map fills the frame behind the two figures
  add(w0, hold(w0, S(2) - 0.25, 1.06));
  const eu = frame(P("london", "vienna", "almaden", "edinburgh"), S(2) + 0.45, WHIP, 0.75, 60);
  add(eu, hold(eu, S(4) - 0.3, 1.06));
  const mv = frame([pl([-80, 40.5]), pl([-74.5, 37])], S(4) + 0.5, WHIP, 1.7);
  add(mv, hold(mv, S(7) - 0.3, 1.06));
  const ld = frame([pl([-2.2, 52.6]), pl([1.6, 50.6])], S(7) + 0.5, WHIP, 1.7);
  add(ld, hold(ld, S(9) - 0.2, 1.04));
  const uc = frame([pl([-0.9, 51.9]), pl([0.6, 51.2])], S(9) + 0.3, IO, 2.2);
  add(uc, hold(uc, S(11) - 0.2, 1.03));
  const sp = frame(P("almaden", "london", "vienna", "edinburgh"), S(14) + 0.4, WHIP, 0.75, 60);
  add(sp, hold(sp, S(18) - 0.2, 1.05));
  const e0 = wide(S(18) + 0.5);
  add(e0, hold(e0, TOTAL, 1.04));
  return k.sort((a, b) => a.t - b.t);
})();
const keyCam = (t: number): MCam => {
  let i = 0;
  while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  if (t <= a.t || a === b) return a;
  const u = b.e(cl((t - a.t) / (b.t - a.t)));
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * u) };
};
// the map layer: full screen when it is tall enough, otherwise a band slid so the focus lands where it should
const view = (t: number) => {
  const k = keyCam(t), f = FOC(t);
  const s = Math.max(k.s, SFLOOR);
  const full = MAP_H * s;
  const ox = cl(f.x - k.x * s, SW - MAP_W * s, 0);
  if (full >= SH) return { s, ox, oy: cl(f.y - k.y * s, SH - full, 0), band: false };
  return { s, ox, oy: cl(f.y - k.y * s, 1240 - full, 640), band: true };
};

/* ---------- component ---------- */
export const V61M: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V61_FPS;
  const v = view(t), nv = view(t + 1 / V61_FPS);
  const vel = Math.hypot(nv.ox - v.ox, nv.oy - v.oy) + Math.abs(Math.log(nv.s / v.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 6 * wob(t * 0.15, 1), y: 6 * wob(t * 0.15, 4) };
  const atP = (p: Pt): Pt => ({ x: v.ox + p.x * v.s + dr.x, y: v.oy + p.y * v.s + dr.y });
  const at = (c: string) => atP(mp(c));
  const atL = (ll: LL) => atP(pl(ll));
  const pa = Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));
  const dim = 1 - 0.9 * pa;
  const wa = winA(t);
  const endA = ramp(t, S(LAST) + 0.2, S(LAST) + 0.7);

  type Ch = { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" };
  const chips: Ch[] = [];
  const dots: { p: Pt; k: number; pulse: number; tone?: "brick" }[] = [];
  const chip = (key: string, p: Pt, text: string, an: An | "c", a0: number, a1: number, big = 1, tone?: "brick") => {
    if (t < a0 - 0.15 || t > a1 + 0.05) return;
    chips.push({ key, p, text, an, k: ramp(t, a0 - 0.1, a0 + 0.25, BACK) * (1 - ramp(t, a1 - 0.25, a1, IO)), big, tone });
  };
  const dot = (c: string, a0: number, a1: number, tone?: "brick") => { const k = win(t, a0, a1, 0.3, 0.3); if (k > 0.01) dots.push({ p: at(c), k, pulse: ((t - a0) % 1.5) / 0.9, tone }); };

  // hook: the 18th-century world
  dot("london", 0.1, S(2) - 0.1); dot("paris", 0.25, S(2) - 0.1); dot("mv", 0.4, S(2) - 0.1);

  // bloodletting all over Europe
  chip("leech", at("europe"), "زالو، همه‌جا!", "c", T_LEECH, T_HEAD - 0.05, 1);
  chip("fr", at("paris"), "فرانسه: سالی ده‌ها میلیون زالو!", "u", T_HEAD, T_WHITE + 0.3, 1);
  chip("white", at("europe"), "سفید شد!", "c", T_WHITE, S(4) - 0.15, 1, "brick");
  // Washington at Mount Vernon
  dot("mv", S(4), S(7) - 0.1);
  chip("mv", at("mv"), "مونت ورنون، ویرجینیا", "u", S(4) + 0.5, T_DOCS - 0.1, 1);
  chip("gw", at("mv"), "خونه‌ی جورج واشنگتن", "d", T_GEORGE + 0.3, T_POOR - 0.2, 0);
  // London: surgery and Liston
  dot("london", S(7), S(11) - 0.1, "brick");
  chip("ld", at("london"), "لندن", "u", S(7) + 0.5, S(9) - 0.1, 1);
  chip("ucl", at("ucl"), "بیمارستان یونیورسیتی کالج", "u", T_LISTON, S(11) - 0.2, 1);
  chip("rush", at("ucl"), "عجله!", "d", T_RUSH, S(11) - 0.2, 1, "brick");
  // mercury from Almadén
  dot("almaden", S(14), S(18) - 0.1, "brick");
  chip("alm", at("almaden"), "معدن جیوه‌ی آلمادن", "d", S(14) + 0.4, T_SYPH - 0.05, 1);
  chip("syph", at("paris"), "داروی سفلیس", "u", T_SYPH, S(15), 1);
  chip("piles", at("london"), "داروی بواسیر", "u", T_PILES, S(15), 1);
  chip("look", { x: 820, y: 862 }, "ببین! سموم داره می‌زنه بیرون!", "u", T_LOOK, S(17) - 0.1, 1);
  // the end
  if (endA > 0) for (const c of ["mv", "london", "almaden"]) dots.push({ p: at(c), k: endA * 0.9, pulse: ((t - S(LAST)) % 1.8) / 1.0, tone: "brick" });

  const band = (p: Pt) => cl((p.x - 25) / 110) * cl((SW - 25 - p.x) / 110) * cl((p.y - 650) / 100) * cl((1460 - p.y) / 100);
  const body = (c: { p: Pt; an: An | "c" }): Pt => ({ x: c.p.x + (c.an === "r" ? 130 : c.an === "l" ? -130 : 0), y: c.p.y });
  const shown = chips.map((c) => ({ ...c, k: c.k * band(body(c)) * dim })).filter((c) => c.k > 0.01);

  const ukA = Math.max(win(t, S(7), S(11) - 0.1), 0.6 * endA);
  const usA = Math.max(win(t, S(4) - 0.1, S(7) - 0.1), 0.6 * endA);
  const frA = Math.max(win(t, S(2), S(4) - 0.1), win(t, T_SYPH - 0.1, S(15)));
  const esA = Math.max(win(t, S(14), S(18) - 0.1), 0.6 * endA);
  const sw = 2.6 / v.s;
  const country = (id: string, a: number, rgb: string) =>
    a > 0.01 ? <path key={id} d={(BD.countries as Record<string, string>)[id]} fill={`rgba(${rgb},${0.18 * a})`} stroke="#fff" strokeOpacity={a} strokeWidth={sw * 1.15} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${sw * 3}px rgba(${rgb},${0.55 * a}))` }} /> : null;
  const h = v.band ? MAP_H * v.s : SH;
  const top = v.band ? v.oy : 0;

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: "0 0", transform: `translate(${v.ox + dr.x}px, ${v.oy + dr.y}px) scale(${v.s})`, filter: blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
          <Img src={staticFile("v61/map.jpg")} style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
          <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {country("usa", usA, "255,196,84")}
            {country("uk", ukA, "224,92,58")}
            {country("france", frA, "255,196,84")}
            {country("spain", esA, "200,210,220")}
          </svg>
        </div>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(14,8,5,.5) 100%)" }} />
      </div>
      {v.band && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: top - 2, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: top + h, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />
        </>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.66) 0%, rgba(14,8,5,.32) 55%, rgba(14,8,5,0) 100%)" }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DEFS}
        <g opacity={dim}>
          <MapProps t={t} at={at} atL={atL} s={v.s} />
          {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
          {dots.map((d, i) => <Dot key={i} {...d} />)}
        </g>
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}
      <PatientWindow t={t} a={wa * dim} />
      <Medals t={t} pos={{ x: 210, y: 1130 }} size={220} noRisk />
      <DeathPrint t={t} />
      <Stamp x={540} y={1180} text="رسماً کشتنش!" k={ramp(t, T_KILL - 0.1, T_KILL + 0.25, BACK) * win(t, T_KILL - 0.15, S(7) + 0.1, 0.1, 0.3)} />
      <Stamp x={540} y={1200} text="مسموم!" k={ramp(t, T_POISON - 0.05, T_POISON + 0.3, BACK) * win(t, T_POISON - 0.1, S(18) + 0.05, 0.1, 0.3)} />
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <LicensePanel t={t} />
      <TheatrePanel t={t} />
      <Stamp x={540} y={1000} text="نتیجه چی شد؟" tone="gold" fs={70} rot={-4} k={ramp(t, S(11) - 0.1, S(11) + 0.2, BACK) * win(t, S(11) - 0.15, S(12) + 0.15, 0.1, 0.25)} />
      <HookCast t={t} />
      <HookTitle t={t} />
      {CARDS.map((d) => <Card key={d.from} d={d} t={t} />)}
      <EndFollow t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v61/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};

/* ---------- map-side props ---------- */
const MapProps: React.FC<{ t: number; at: (c: string) => Pt; atL: (ll: LL) => Pt; s: number }> = ({ t, at, atL, s }) => {
  const out: React.ReactNode[] = [];
  // leeches swarming over Europe, then the continent goes pale
  {
    const a = win(t, T_LEECH - 0.2, S(4) - 0.1, 0.3, 0.35);
    if (a > 0.01) EU.forEach((ll, i) => {
      const ti = T_LEECH - 0.15 + (i / EU.length) * 1.6;
      const k = ramp(t, ti, ti + 0.3, BACK);
      if (k <= 0.01) return;
      const p = atL([ll[0] + Math.sin(t * 0.8 + i) * 0.25, ll[1] + Math.cos(t * 0.7 + i * 1.3) * 0.15]);
      const sz = (52 + 26 * cl((s - 0.4) / 0.6)) * k;
      out.push(<use key={`l${i}`} style={{ filter: "drop-shadow(0 0 2px rgba(255,236,190,1)) drop-shadow(0 0 5px rgba(255,214,140,.8))" }} href="#v61leech" x={p.x - sz / 2} y={p.y - sz / 4} width={sz * (1 + 0.1 * Math.sin(t * 7 + i))} height={sz / 2} opacity={a} transform={`rotate(${(i * 47) % 180 + 10 * Math.sin(t * 2 + i)} ${p.x} ${p.y})`} />);
    });
    const pale = ramp(t, T_DRAIN, T_WHITE + 0.3) * win(t, T_DRAIN, S(4) - 0.1, 0.1, 0.35);
    if (pale > 0.01) { const c = at("europe"); out.push(<ellipse key="pale" cx={c.x} cy={c.y} rx={520 * s} ry={300 * s} fill="rgba(245,240,230,.4)" opacity={pale} style={{ filter: "blur(30px)" }} />); }
  }
  // Washington's three doctors converge on Mount Vernon
  {
    const a = win(t, T_DOCS - 0.2, T_POOR - 0.1, 0.3, 0.3);
    if (a > 0.01) {
      const m = at("mv");
      [[-260, -40], [240, -60], [-40, 220]].forEach(([dx, dy], i) => {
        const u = ramp(t, T_DOCS - 0.1 + i * 0.15, T_DOCS + 0.7 + i * 0.15, OUT);
        const x = m.x + dx * (1.6 - 1.0 * u), y = m.y + dy * (1.6 - 1.0 * u);
        out.push(<g key={`d${i}`} opacity={a} transform={`translate(${x} ${y + 4 * Math.sin(t * 5 + i)}) scale(${dx > 0 ? -1.3 : 1.3} 1.3)`}><use href="#v61doctor" x={-55} y={-120} width={110} height={170} /></g>);
      });
    }
  }
  // mercury flows out of Almadén to the capitals
  {
    const a = win(t, S(14) + 0.3, S(18) - 0.1, 0.3, 0.35);
    if (a > 0.01) {
      const o = at("almaden");
      ["london", "paris", "vienna", "edinburgh"].forEach((c, i) => {
        const b = at(c);
        const p = ramp(t, S(14) + 0.5 + i * 0.15, S(14) + 1.2 + i * 0.15, IO);
        out.push(<SilverArc key={`a${c}`} a={o} b={b} p={p} alpha={a} />);
        for (let j = 0; j < 4; j++) {
          const u = ((t - S(14) - 1) * 0.5 + j / 4 + i * 0.13) % 1;
          if (t < S(14) + 1.1) continue;
          const q = arcPt(o, b, u);
          out.push(<circle key={`m${c}${j}`} cx={q.x} cy={q.y} r={9} fill="url(#v61silver)" opacity={a * Math.min(1, u * 5, (1 - u) * 5)} />);
        }
      });
      if (t > T_MERC - 0.2) {
        const m = at("almaden");
        out.push(<g key="bottle" opacity={a * ramp(t, T_MERC - 0.2, T_MERC + 0.2)} transform={`translate(${m.x + 90} ${m.y - 150}) rotate(${-25 + 6 * Math.sin(t * 2)})`}><use href="#v61bottle" x={-48} y={-80} width={96} height={160} /></g>);
      }
    }
  }
  // «چند بار رفته بودیم زیر خاک»: a gravestone for each death, on the map
  {
    const a = win(t, T_TIMES - 0.3, S(LAST) + 0.2, 0.3, 0.3);
    if (a > 0.01) [["mv", "فصد"], ["london", "جراحی"], ["almaden", "جیوه"]].forEach(([c, n], i) => {
      const u = ramp(t, T_TIMES - 0.2 + i * 0.22, T_TIMES + 0.3 + i * 0.22, BACK);
      const p = at(c);
      out.push(<g key={`g${i}`} opacity={a * Math.min(1, u * 2)} transform={`translate(${p.x} ${p.y - 10 + (1 - u) * 80}) scale(${0.75 + 0.25 * u})`}>
        <path d="M-60,40 L-60,-60 Q-60,-112 0,-112 Q60,-112 60,-60 L60,40 Z" fill="#6E6A62" stroke="#2a241c" strokeWidth={4} />
        <text x={0} y={-48} textAnchor="middle" fontFamily="Chakra Petch" fontWeight={600} fontSize={26} fill="#2a241c">R.I.P</text>
        <text x={0} y={6} textAnchor="middle" fontFamily="Estedad" fontWeight={900} fontSize={32} fill="#FBEBCB" direction="rtl">{n}</text>
      </g>);
    });
  }
  return <>{out}</>;
};
const arcPt = (a: Pt, b: Pt, v: number): Pt => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  let nx = dy / len, ny = -dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const lift = Math.min(140, len * 0.25);
  const c = { x: (a.x + b.x) / 2 + nx * lift, y: (a.y + b.y) / 2 + ny * lift };
  return { x: (1 - v) ** 2 * a.x + 2 * (1 - v) * v * c.x + v * v * b.x, y: (1 - v) ** 2 * a.y + 2 * (1 - v) * v * c.y + v * v * b.y };
};
const SilverArc: React.FC<{ a: Pt; b: Pt; p: number; alpha: number }> = ({ a, b, p, alpha }) => {
  if (p <= 0 || alpha <= 0.01) return null;
  const d = Array.from({ length: 33 }, (_, i) => { const q = arcPt(a, b, (i / 32) * p); return `${i ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join("");
  return (
    <g opacity={alpha}>
      <path d={d} fill="none" stroke="rgba(200,210,220,.25)" strokeWidth={9} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#E8ECF0" strokeWidth={3} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(220,230,240,.9))" }} />
    </g>
  );
};
const Dot: React.FC<{ p: Pt; k: number; pulse: number; tone?: "brick" }> = ({ p, k, pulse, tone }) => {
  if (k <= 0.01) return null;
  const ring = tone === "brick" ? "255,150,110" : "255,214,140";
  return (
    <g opacity={Math.min(1, k)}>
      {pulse > 0 && pulse < 1 && <circle cx={p.x} cy={p.y} r={8 + 46 * pulse} fill="none" stroke={`rgba(${ring},${1 - pulse})`} strokeWidth={2.5} />}
      <circle cx={p.x} cy={p.y} r={7} fill="#fff4d6" stroke="rgba(120,70,10,.6)" strokeWidth={1.5} style={{ filter: `drop-shadow(0 0 6px rgba(${ring},.95))` }} />
    </g>
  );
};
/** the body chart from the first version, cropped into a framed window on the right */
const PatientWindow: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  if (a <= 0.01) return null;
  const cam = camAt(t), nx = camAt(t + 1 / V61_FPS);
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 0, y: 0 };
  const atB = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s, y: 985 + (p.y - cam.y) * cam.s });
  const K = 0.55, X0 = 140, Y0 = 590, W = 440, H = 420;
  return (
    <div style={{ position: "absolute", left: 610, top: 880, width: W, height: H, borderRadius: 26, overflow: "hidden", opacity: Math.min(1, a), transform: `translateY(${(1 - a) * 40}px) scale(${0.92 + 0.08 * a})`,
      boxShadow: "0 0 0 3px rgba(242,184,96,.9), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.45), 0 18px 40px rgba(0,0,0,.65)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transformOrigin: "0 0", transform: `translate(${-X0 * K}px, ${-Y0 * K}px) scale(${K})` }}>
        <World cam={cam} dr={dr} blur={blur} t={t} />
        <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{DEFS}<Props t={t} atB={atB} cam={cam} inWindow /></svg>
      </div>
      <div dir="rtl" style={{ position: "absolute", right: 14, top: 12, padding: "2px 16px 6px", borderRadius: 12, background: "rgba(20,12,6,.88)", border: "1.5px solid rgba(242,184,96,.7)", fontFamily: "Vazirmatn", fontWeight: 900, fontSize: 26, color: "#FBEBCB" }}>بیمار</div>
    </div>
  );
};

/* ---------- the hook: the patient sneezes, the doctor jumps in with his saw and leeches ---------- */
const T_GAT = Wd(0, "گات");
const HOOK_END = S(1) - 0.05;
// one sneeze: lean back (wind-up), snap forward, settle
const sneeze = (t: number, t0: number) => {
  const wind = ramp(t, t0 - 0.22, t0, Easing.inOut(Easing.quad)), snap = ramp(t, t0, t0 + 0.09, Easing.out(Easing.quad)), back = ramp(t, t0 + 0.09, t0 + 0.6, Easing.out(Easing.back(2)));
  const k = wind * (1 - snap) * 1 + snap * (1 - back) * -1.6;
  return k; // +1 = leaning back, -1.6 = thrown forward
};
const Spray: React.FC<{ t: number; t0: number; x: number; y: number }> = ({ t, t0, x, y }) => {
  const u0 = t - t0;
  if (u0 < 0 || u0 > 0.9) return null;
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => {
        const a = -0.55 + 0.9 * rnd(i * 3 + Math.round(t0 * 10)), v = 520 + 520 * rnd(i * 7 + 1), d = Math.max(0, u0 - 0.02 * rnd(i));
        const px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + 520 * d * d;
        return <circle key={i} cx={px} cy={py} r={2.5 + 4 * rnd(i * 5)} fill="rgba(225,240,255,.9)" opacity={Math.max(0, 1 - u0 / 0.8)} />;
      })}
    </>
  );
};
const Glint: React.FC<{ t: number; t0: number; x: number; y: number }> = ({ t, t0, x, y }) => {
  const u = (t - t0) / 0.45;
  if (u < 0 || u > 1) return null;
  const k = Math.sin(Math.PI * u), r = 46 * k;
  return (
    <g transform={`translate(${x} ${y}) rotate(${u * 90})`} opacity={k}>
      <path d={`M0,${-r} L${r * 0.16},${-r * 0.16} L${r},0 L${r * 0.16},${r * 0.16} L0,${r} L${-r * 0.16},${r * 0.16} L${-r},0 L${-r * 0.16},${-r * 0.16} Z`} fill="#FFF8E6" style={{ filter: "drop-shadow(0 0 10px rgba(255,236,190,1))" }} />
    </g>
  );
};
const HookCast: React.FC<{ t: number }> = ({ t }) => {
  if (t > HOOK_END + 0.5) return null;
  const out = ramp(t, HOOK_END - 0.15, HOOK_END + 0.35, Easing.in(Easing.cubic));
  const push = 1 + 0.05 * ramp(t, 0, HOOK_END, LIN);
  // the patient (left): shivering, two sneezes, recoils when the doctor lands
  const PH = 720, PW = (PH * 1024) / 1536, PX = 0, PY = 1318 - PH;
  const sn = sneeze(t, 0.2) + sneeze(t, T_COLD + 0.15);
  const pin = ramp(t, -0.35, 0.05, BACK);
  const fear = ramp(t, T_DOC0 + 0.1, T_DOC0 + 0.4, Easing.out(Easing.back(2)));
  const shiver = 1.6 * Math.sin(t * 46) + 1.0 * Math.sin(t * 31);
  const pRot = 4 * sn - 5 * fear + 0.4 * Math.sin(t * 40);
  const pX = PX + shiver - 14 * sn - 34 * fear - 700 * out;
  const nose = { x: pX + PW * 0.69 - 30 * sn, y: PY + PH * 0.2 + 8 * sn };
  // the doctor (right): jumps in on «دکتر», leans toward the viewer on «گات بده»
  const DH = 900, DW = (DH * 1024) / 1536, DX = 1080 - DW + 20, DY = 1318 - DH;
  const din = ramp(t, T_DOC0 - 0.15, T_DOC0 + 0.3, Easing.out(Easing.back(1.4)));
  const lean = ramp(t, T_GAT - 0.05, T_GAT + 0.35, Easing.out(Easing.back(1.6)));
  const dVel = Math.abs(ramp(t + 1 / 30, T_DOC0 - 0.15, T_DOC0 + 0.3, Easing.out(Easing.back(1.4))) - din) * 700 * 30;
  const dX = DX + (1 - din) * 760 - 26 * lean + 760 * out, dRot = 12 * (1 - din) - 4 * lean + 0.8 * Math.sin(t * 2.4), dS = 1 + 0.08 * lean;
  const sawTip = { x: dX + DW * 0.3 * dS, y: DY + DH * 0.025 };
  const achoo = Math.max(win(t, 0.25, 1.0, 0.1, 0.25), win(t, T_COLD + 0.2, T_COLD + 0.95, 0.1, 0.25));
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1150px", transform: `scale(${push})`, opacity: 1 - 0.6 * out }}>
      {/* a dark pool so the two figures sit on the map */}
      <div style={{ position: "absolute", left: -100, right: -100, top: 780, height: 700, background: "radial-gradient(ellipse at 50% 70%, rgba(14,8,5,.75) 0%, rgba(14,8,5,.45) 45%, rgba(14,8,5,0) 72%)", opacity: 1 - out }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ellipse cx={pX + PW * 0.52} cy={1314} rx={PW * 0.46} ry={22} fill="rgba(0,0,0,.55)" opacity={pin} />
        <ellipse cx={dX + DW * 0.5} cy={1314} rx={DW * 0.34 * dS} ry={20} fill="rgba(0,0,0,.55)" opacity={din} />
        {/* the stool under the patient */}
        <g opacity={pin} transform={`translate(${pX} 0)`}>
          <rect x={PW * 0.16} y={PY + PH * 0.6} width={PW * 0.7} height={22} rx={6} fill="#4A2E16" stroke="#1a0f06" strokeWidth={3} />
          <path d={`M${PW * 0.22},${PY + PH * 0.62} L${PW * 0.18},1312 M${PW * 0.8},${PY + PH * 0.62} L${PW * 0.84},1312`} stroke="#4A2E16" strokeWidth={16} strokeLinecap="round" />
        </g>
      </svg>
      <Img src={staticFile("v61/hook/patient.png")} style={{ position: "absolute", left: pX, top: PY, width: PW, height: PH, transformOrigin: "50% 92%", transform: `rotate(${pRot}deg) scale(${(0.7 + 0.3 * pin) * (1 + 0.025 * Math.max(0, -sn))}, ${(0.7 + 0.3 * pin) * (1 - 0.03 * Math.max(0, -sn))})`, opacity: Math.min(1, pin * 1.5), filter: "drop-shadow(0 14px 22px rgba(0,0,0,.6)) drop-shadow(0 0 2px rgba(255,226,160,.35))" }} />
      {din > 0.001 && <Img src={staticFile("v61/hook/doctor.png")} style={{ position: "absolute", left: dX, top: DY, width: DW, height: DH, transformOrigin: "50% 98%", transform: `rotate(${dRot}deg) scale(${dS})`, filter: `drop-shadow(0 16px 24px rgba(0,0,0,.6)) drop-shadow(0 0 2px rgba(255,226,160,.35))${dVel > 4 ? ` blur(${Math.min(8, dVel * 0.25).toFixed(1)}px)` : ""}` }} />}
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Spray t={t} t0={0.2} x={nose.x} y={nose.y} />
        <Spray t={t} t0={T_COLD + 0.15} x={nose.x} y={nose.y} />
        <Glint t={t} t0={T_DOC0 + 0.35} x={sawTip.x} y={sawTip.y} />
        <Glint t={t} t0={T_GAT + 0.2} x={sawTip.x - 8} y={sawTip.y + 6} />
      </svg>
      {achoo > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: nose.x + 40, top: nose.y - 150, transform: `rotate(-8deg) scale(${0.6 + 0.4 * Math.min(1, achoo * 1.4)})`, opacity: Math.min(1, achoo * 1.5), fontFamily: "Estedad", fontWeight: 900, fontSize: 72, color: "#FBEBCB", textShadow: "0 4px 14px rgba(0,0,0,.85), 0 0 3px #000", whiteSpace: "nowrap" }}>اَچه!</div>
      )}
      <Stamp x={540} y={1215} text="۱۰ برابر خطر مرگ!" fs={64} rot={-5} k={ramp(t, T_10 - 0.05, T_10 + 0.3, BACK) * win(t, T_10 - 0.1, HOOK_END + 0.2, 0.1, 0.3)} />
    </div>
  );
};
/* ---------- look frames ---------- */
export const V61M_LOOK: number[] = [0.05, 0.28, Wd(0, "سرما") + 0.3, Wd(0, "دکتر") + 0.05, Wd(0, "دکتر") + 0.5, Wd(0, "گات") + 0.4, Wd(0, "۱۰") + 0.4, S(1) + 0.2, S(1) + 0.8, T_LEECH + 0.8, T_HEAD + 0.3, T_WHITE + 0.3, T_GEORGE + 0.6, T_DOCS + 0.9, S(5) + 4.6, T_POOR + 0.6, S(7) + 1.0, S(8) + 3.2, T_LISTON + 0.4, S(10) + 4.0, S(10) + 6.5, S(12) + 2.0, S(14) + 1.6, T_PILES + 0.4, S(15) + 2.2, T_LOOK + 0.5, S(17) + 1.2, T_TIMES + 0.8, S(LAST) + 1.5];
