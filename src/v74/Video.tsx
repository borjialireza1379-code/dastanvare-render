import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import {
  Desk, Dust, E, FA, FAN, FA_T, FA_UI, FPS, GOLD, GoldLine, Grain, INK, IO, LIN, Leader, MuseumShot, OUT, Pill, Print, S, SH, SOFT, SW, Stamp, Suspect, TOTAL, W,
  cl, goldText, img, lerp, ramp,
} from "./base";
import { C, Chip, MapBase, MapWord, Pin, ROUTE, Ring, Route, camAt, viewOf, type Key } from "./map";
import { Plan } from "./plan";
import { BankCut, Bench, CaseFile, CommentIcon, Compare, Coins, Doc, Duel, Forces, IdCard, LanternGold, LikeSub, Questions, Recon, TitleCard, Wall, assetFile, hasRecon } from "./scenes";

// v74 «گنج جیحون» — Agarlogy, «عجیب‌ترین گنج‌های تاریخ» ep. 1, 16:9 long-form.
// Narration: the user's own take (videos/74/vo/raw.wav, teaser cut at 499 s), times from Whisper (videos/74/align.mjs),
// with a 4.5 s pause opened after «یه کارگاه زرگری داشت.» for the like/subscribe stamp (public/v74/vo-final.wav).
// Hard cuts between scenes; inside a scene only slow, eased moves.
export const V74_FPS = FPS;
const END = TOTAL + 1.6;
export const V74_FRAMES = Math.ceil(END * FPS);

type Sc = { a: number; el: (t: number, a: number, b: number) => React.ReactNode };
const L = 0.12; // a cut lands this much before the sentence

/* ---------- helpers ---------- */
const mapScene = (keys: Key[], night: number, over: (t: number, P: ReturnType<typeof viewOf>["P"], cam: ReturnType<typeof camAt>) => React.ReactNode, opts: { rivers?: (t: number) => number; hi?: (t: number) => { id: "afghanistan" | "tajikistan" | "uzbekistan" | "pakistan" | "iran" | "india" | "uk" | "turkmenistan"; a: number; tone?: "gold" | "red" | "rose" }[]; borders?: number } = {}) =>
  (t: number) => {
    const cam = camAt(keys, t);
    const v = viewOf(cam);
    return (
      <MapBase cam={cam} night={night} rivers={opts.rivers?.(t) ?? 0} hi={opts.hi?.(t) ?? []} borders={opts.borders ?? 0.3}>
        {over(t, v.P, cam)}
      </MapBase>
    );
  };
/** a museum shot of a real photo, full frame, contain */
const shot = (src: string, o: { pos?: string; box?: [number, number, number, number]; drift?: [number, number, number]; fit?: "contain" | "cover"; light?: [number, number] } = {}) =>
  (t: number, a: number, b: number) => <MuseumShot t={t} a={a} b={b} src={src} fit={o.fit ?? "contain"} pos={o.pos} box={o.box} drift={o.drift ?? [0, 0, 0.03]} light={o.light} />;
/** screen point of a normalised spot in a "contain" photo inside box, with the MuseumShot drift applied */
const inShot = (iw: number, ih: number, box: [number, number, number, number], nx: number, ny: number, t: number, a: number, b: number, z = 0.03): [number, number] => {
  const [bx, by, bw, bh] = box;
  const s = Math.min(bw / iw, bh / ih), w = iw * s, h = ih * s, x0 = bx + (bw - w) / 2, y0 = by + (bh - h) / 2;
  const e = SOFT(cl((t - a) / Math.max(0.1, b - a)));
  const cx = bx + bw / 2, cy = by + bh / 2, sc = 1 + z * e;
  const px = x0 + nx * w, py = y0 + ny * h;
  return [cx + (px - cx) * sc, cy + (py - cy) * sc];
};

/* the three merchants (names as in Dalton 1905, p. 3) */
const MERCH = [
  { name: "وزی‌الدین", latin: "Wazi ad-Din" },
  { name: "غلام‌محمد", latin: "Ghulam Muhammad" },
  { name: "شکرعلی", latin: "Shuker Ali" },
];
const Merchants: React.FC<{ t: number; at: number; out?: number; stamp?: { text: string; at: number; tone?: "red" | "gold" } }> = ({ t, at, out, stamp }) => (
  <>
    {MERCH.map((m, i) => (
      <Suspect key={i} t={t} at={at + i * 0.25} x={1390 - i * 470} y={130} w={420} name={m.name} latin={m.latin} role="تاجر · بخارا" src={PORT(`p-merchant${i + 1}`)} pos="50% 30%" silhouette out={out} nameFs={50} />
    ))}
    {stamp && MERCH.map((_, i) => <Stamp key={i} x={1600 - i * 470} y={520} text={stamp.text} t={t} at={stamp.at + i * 0.18} tone={stamp.tone} fs={46} rot={-10} />)}
  </>
);

/* the Kabul → Peshawar road: the gamble is lost between Seh Baba and Jagdalak (Dalton p. 2), the loot goes to the Karkachcha caves */
const AMBUSH_MAP = mapScene([{ t: S(44) - 0.12, lon: 70.4, lat: 34.3, s: 2.6 }, { t: S(45), lon: 69.9, lat: 34.35, s: 3.9, e: SOFT }, { t: S(49), lon: 69.75, lat: 34.36, s: 4.4, e: LIN }], 0.35, (t, P) => (
  <>
    <Route P={P} pts={["kabul", "butkhak", "sehbaba", "spot"]} u={ramp(t, S(44) - 0.1, S(45) + 0.2, IO)} red={ramp(t, S(46), S(46) + 0.6)} />
    <Route P={P} pts={["spot", "jagdalak", "gandamak", "jalalabad", "dakka", "khyber", "jamrud", "peshawar"]} u={1} a={0.35 * (1 - ramp(t, S(46), S(46) + 0.5))} head={false} />
    <Pin p={P(C.kabul)} t={t} at={W(44, "کابل")} />
    <Chip {...P(C.kabul)} text="کابل" t={t} at={W(44, "کابل")} an="u" />
    <Pin p={P(C.peshawar)} t={t} at={W(44, "پیشاور")} />
    <Chip {...P(C.peshawar)} text="پیشاور" t={t} at={W(44, "پیشاور")} an="u" />
    <Pin p={P(C.spot)} t={t} at={W(45, "می‌بازن")} red />
    <Chip {...P(C.spot)} text="کمین · بین سه‌بابا و جگدلک" t={t} at={W(45, "می‌بازن") + 0.2} an="d" red />
    {/* the loot carried off into the hills */}
    {(() => { const a = P(C.spot), b = P(C.cave), k = ramp(t, S(48) - 0.1, S(48) + 1.2, IO); return k > 0 && (
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${a.x},${a.y} Q${(a.x + b.x) / 2 + 60},${(a.y + b.y) / 2} ${lerp(a.x, b.x, k)},${lerp(a.y, b.y, k)}`} fill="none" stroke="rgba(255,110,90,.9)" strokeWidth={4} strokeDasharray="10 9" />
      </svg>); })()}
    <Pin p={P(C.cave)} t={t} at={S(48) + 1.1} red />
    <Chip {...P(C.cave)} text="غار کارکَچه" t={t} at={S(48) + 1.2} an="d" red />
    {[0, 1, 2].map((i) => { const p = P(C.spot); const k = ramp(t, S(47), S(47) + 0.4); return k > 0 && <div key={i} style={{ position: "absolute", left: p.x - 70 + i * 50, top: p.y - 90, width: 26, height: 26, borderRadius: 13, background: "#FF8A74", opacity: k * (1 - ramp(t, S(48) + 0.6, S(48) + 1.4)), boxShadow: "0 0 12px rgba(255,110,90,.9)" }} />; })}
  </>
), { borders: 0.3 });

/* the map under the card scenes (user, 2026-12-12: «پس‌زمینه خیلی جاها می‌تونه خود نقشه باشه»): dimmed, slow drift;
   the cards' own translucent dark gradient keeps the text readable. [from, to, camera keys] */
type BD = [number, number, Key[]];
const sb = C.sehbaba, rw = C.rawalpindi, ox: [number, number] = [68.3, 37.1], ld = C.london;
const BACKDROPS: BD[] = [
  [S(31) - L, S(33) - L, [{ t: S(31), lon: 68.6, lat: 37.3, s: 2.2 }, { t: S(33), lon: 68.5, lat: 37.25, s: 2.35, e: LIN }]],
  [S(54) - L, W(56, "گماشته") + 0.2, [{ t: S(54), lon: sb[0], lat: sb[1], s: 3.0 }, { t: S(57), lon: sb[0] + 0.1, lat: sb[1], s: 3.2, e: LIN }]],
  [S(68) - L, S(70) - L, [{ t: S(68), lon: sb[0], lat: sb[1], s: 3.0 }, { t: S(70), lon: sb[0], lat: sb[1], s: 3.15, e: LIN }]],
  [S(74) - L, S(78) - L, [{ t: S(74), lon: sb[0], lat: sb[1], s: 2.6 }, { t: S(76), lon: rw[0], lat: rw[1], s: 2.4, e: IO }, { t: S(78), lon: rw[0], lat: rw[1], s: 2.5, e: LIN }]],
  [S(81) - L, S(87) - L, [{ t: S(81), lon: rw[0], lat: rw[1], s: 2.8 }, { t: S(87), lon: rw[0], lat: rw[1], s: 3.2, e: LIN }]],
  [S(90) - L, S(102) - L, [{ t: S(90), lon: ld[0], lat: ld[1], s: 1.5 }, { t: S(102), lon: ld[0], lat: ld[1], s: 1.75, e: LIN }]],
  [S(108) - L, S(112) - L, [{ t: S(108), lon: 20, lat: 47, s: 0.55 }, { t: S(112), lon: 22, lat: 47, s: 0.58, e: LIN }]],
  [S(128) - L, S(132) - L, [{ t: S(128), lon: ox[0], lat: ox[1], s: 2.4 }, { t: S(132), lon: ox[0], lat: ox[1], s: 2.6, e: LIN }]],
  [S(139) - L, S(142) - L, [{ t: S(139), lon: 34.5, lat: 45, s: 0.43 }, { t: S(142), lon: 34.5, lat: 45, s: 0.45, e: LIN }]],
  [S(142) - L, S(150) - L, [{ t: S(142), lon: ox[0], lat: ox[1], s: 3.0 }, { t: S(150), lon: ox[0] + 0.2, lat: ox[1], s: 3.4, e: LIN }]],
];
const Backdrop: React.FC<{ t: number; keys: Key[] }> = ({ t, keys }) => <MapBase cam={camAt(keys, t)} night={0.18} borders={0.2} />;

/* portraits the user made for the unknown people (flow-prompts-2.md); «؟» silhouettes until they exist */
const PORT = (n: string) => assetFile(n) as string | undefined;

/* ================= the timeline ================= */
const LIKE_A = E(77) + 0.15; // runs until the next scene (S(78) − L)

const SCENES: Sc[] = [
  /* ---------- 1 · midnight ---------- */
  { a: 0, el: mapScene([{ t: 0, lon: 68.4, lat: 35.4, s: 1.45 }, { t: S(3), lon: 69.58, lat: 34.38, s: 3.8, e: SOFT }], 0.6, (t, P) => (
    <>
      <Pin p={P(C.cave)} t={t} at={S(2) + 0.1} red />
      <Chip {...P(C.cave)} text="نیمه‌شب" t={t} at={S(2) + 0.2} an="u" big red />
      <GoldLine t={t} at={0.15} text={`سال ${FA(1880)}`} fs={150} y={SH * 0.4} sub="کوه‌های افغانستان" subAt={S(1)} out={S(2) + 0.2} />
    </>
  )) },
  { a: S(3) - L, el: (t, a, b) => hasRecon("01-hideout")
      ? <Recon name="01-hideout" t={t} a={a} b={b} />
      : <Plan t={t} c={{ in: a, bandits: a + 0.3, gold: a + 1.2, zoom: [a, b, 1.06, 1030, 600] }} /> },
  { a: S(4) - L, el: (t, a, b) => (
    <>
      {shot("real/armlet.jpg", { box: [SW / 2 - 540, 0, 1080, SH] })(t, a, b)}
      <GoldLine t={t} at={W(5, "دو")} text={`${FA(2400)} سال پیش`} fs={80} x={330} y={SH * 0.42} align="c" />
      <GoldLine t={t} at={W(5, "هخامنشی")} text="هخامنشی" fs={100} x={SW - 300} y={SH * 0.58} />
    </>
  ) },
  // «راهزن‌ها دارن تقسیمش می‌کنن» on the plan; the knife on the scabbard (Flow clip, from 2.8 s) right on «تیکه‌تیکه»
  { a: S(6) - L, el: (t, a, b) => <Plan t={t} c={{ in: a - 5, bandits: a - 5, gold: a - 5, zoom: [a, b, 1.1, 1030, 600], hiItems: [[a + 0.3, "gold"]] }} /> },
  { a: S(7) - L, el: (t, a, b) => (
    <>
      {hasRecon("01-hideout") ? <Recon name="01-hideout" t={t} a={a} b={b} offset={2.8} /> : <LanternGold t={t} a={a} b={b} />}
      <Stamp x={SW - 330} y={SH - 200} text="تیکه‌تیکه" t={t} at={W(8, "تیکه‌تیکه")} fs={64} rot={-8} />
    </>
  ) },
  { a: S(9) - L, el: (t, a, b) => <Plan t={t} c={{ in: a, bandits: a, gold: a, cut: a, wounded: [W(9, "زخمی‌ان"), W(9, "زخمی‌ان") + 0.25, W(9, "زخمی‌ان") + 0.5, W(9, "زخمی‌ان") + 0.75], zoom: [a, b, 1.05, 960, 560] }} /> },
  { a: S(12) - L, el: (t, a, b) => hasRecon("05-officer")
      ? <Recon name="05-officer" t={t} a={a} b={b} />
      : <Plan t={t} c={{ in: a - 9, bandits: a - 9, gold: a - 9, cut: a - 9, wounded: [a - 9, a - 9, a - 9, a - 9], approach: [S(12), S(15) + 3], zoom: [a, b, 1.0, 960, 560] }} /> },
  { a: S(15) - L, el: (t, a, b) => <Plan t={t} c={{ in: a - 9, bandits: a - 9, gold: a - 9, cut: a - 9, wounded: [a - 9, a - 9, a - 9, a - 9], approach: [S(12), S(15) + 3], versus: S(15), zoom: [a, b, 1.03, 960, 560] }} /> },
  { a: S(17) - L, el: (t, a, b) => (
    <>
      {shot("real/gallery.jpg", { fit: "cover", drift: [0, 0, 0.035] })(t, a, b)}
      <Chip x={SW / 2} y={SH - 120} text="لندن · موزه‌ی بریتانیا" t={t} at={W(17, "لندن")} an="c" />
    </>
  ) },
  { a: S(18) - L, el: (t, a, b) => (
    <>
      {shot("real/room4.jpg", { fit: "cover", drift: [0, 0, 0.03] })(t, a, b)}
      <GoldLine t={t} at={W(18, "اصله") - 0.1} text="اصل؟  یا بدل؟" fs={120} y={SH * 0.82} />
    </>
  ) },
  { a: E(18) + 0.05, el: (t, a) => <TitleCard t={t} a={a} b={a + 4.2} /> },

  /* ---------- 2 · the river ---------- */
  { a: E(18) + 4.2, el: mapScene([
      { t: E(18) + 4.2, lon: 38, lat: 41, s: 0.42 }, { t: S(20), lon: 52, lat: 40, s: 0.7, e: SOFT }, { t: S(21) + 0.2, lon: 64.2, lat: 39.6, s: 1.55, e: IO },
      { t: S(22) + 0.2, lon: 64, lat: 39.4, s: 1.3, e: IO }, { t: S(23), lon: 64, lat: 39.4, s: 1.36, e: LIN },
    ], 0, (t, P) => (
      <>
        <Chip {...P(C.london)} text="لندن" t={t} at={E(18) + 4.4} an="u" out={S(20)} />
        <Chip x={SW - 300} y={150} text={`${FA(1880)} ← ${FA(1877)}`} t={t} at={W(19, "عقب") - 0.4} an="c" big out={S(21)} />
        <MapWord {...P([63.6, 40.6])} text="جیحون" t={t} at={S(21)} fs={116} />
        <MapWord {...P([60.8, 36.9])} text="ایران" t={t} at={W(22, "ایران")} fs={84} color="#FFE2B0" />
        <MapWord {...P([66.8, 42.3])} text="توران" t={t} at={W(22, "توران")} fs={84} color="#FFE2B0" />
        <Chip x={SW / 2} y={SH - 110} text="مرز ایران و توران در شاهنامه" t={t} at={W(22, "شاهنامه")} an="c" />
      </>
    ), { rivers: (t) => ramp(t, S(21) - 0.3, S(21) + 0.8), borders: 0.22 }) },
  { a: S(23) - L, el: (t, a, b) => (
    <>
      {hasRecon("02-riverbank") ? <Recon name="02-riverbank" t={t} a={a} b={b} /> : <BankCut t={t} fall={W(23, "می‌ریزه") - 0.3} glint={W(24, "برق") - 0.1} many={S(27) - 0.1} />}
      {/* over the darker water, not the bright sky of the clip */}
      <GoldLine t={t} at={S(25)} text="طلا" fs={140} x={SW * 0.28} y={SH * 0.56} out={S(26) + 0.05} />
      <GoldLine t={t} at={W(26, "یه")} text={FA(1)} fs={150} x={SW * 0.22} y={SH * 0.56} out={W(26, "دو")} />
      <GoldLine t={t} at={W(26, "دو")} text={FA(2)} fs={150} x={SW * 0.22} y={SH * 0.56} out={S(27)} />
      <GoldLine t={t} at={S(27)} text="صدها تیکه" fs={130} x={SW * 0.3} y={SH * 0.56} />
    </>
  ) },
  { a: S(28) - L, el: mapScene([{ t: S(28) - L, lon: 69.2, lat: 37.1, s: 3.1 }, { t: S(31), lon: 69.15, lat: 37.08, s: 3.5, e: LIN }], 0, (t, P) => (
    <>
      <Ring p={P(C.find)} t={t} at={S(28)} r={170} />
      <Pin p={P(C.find)} t={t} at={S(28)} />
      <CaseFile t={t} a={S(28) - 0.05} b={1e9} title="کشف گنج" x={1010} w={830} h={560} rows={[
        { label: "کاشف", at: S(29), v: "مردم همون اطراف" },
        { label: "سال", at: W(30, "کی"), v: <>{FA(1876)} تا {FA(1880)}؟</> },
        { label: "جای دقیق", at: W(30, "کجا"), v: "؟" },
      ]} stamps={[{ text: "ثبت نشده", at: E(30) - 0.2, x: 420, y: 470, rot: -9, fs: 60 }]} />
    </>
  ), { rivers: () => 0.85, borders: 0.2 }) },
  { a: S(31) - L, el: (t, a, b) => (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <IdCard t={t} a={a} b={b + 1} stamp={W(31, "شناسنامه") + 0.1} />
      <GoldLine t={t} at={W(32, "محکم‌تر") - 0.2} text="مال هر کی محکم‌تر بگیره" fs={66} y={SH - 80} />
    </div>
  ) },
  { a: S(33) - L, el: mapScene([{ t: S(33) - L, lon: 67.2, lat: 38.7, s: 2.0 }, { t: S(34), lon: 66.2, lat: 38.9, s: 1.85, e: SOFT }, { t: S(35), lon: 66.2, lat: 38.9, s: 1.8, e: LIN }], 0, (t, P) => (
    <>
      <Pin p={P(C.find)} t={t} at={S(33) - 0.2} />
      <Route P={P} pts={ROUTE.hands} u={ramp(t, S(33) + 0.1, W(33, "بخارا"), IO)} />
      <Pin p={P(C.bukhara)} t={t} at={W(33, "بخارا")} />
      <Chip {...P(C.bukhara)} text="بخارا" t={t} at={W(33, "بخارا")} an="u" big />
      <Merchants t={t} at={S(34) - 0.1} />
    </>
  ), { rivers: () => 0.6, borders: 0.25 }) },

  /* ---------- 3 · the gamble ---------- */
  { a: S(35) - L, el: mapScene([{ t: S(35) - L, lon: 66, lat: 38, s: 1.6 }, { t: S(36) + 0.4, lon: 70.5, lat: 33.4, s: 0.95, e: IO }, { t: S(38), lon: 70.5, lat: 33.4, s: 0.95, e: LIN }, { t: S(39), lon: 69, lat: 34.2, s: 1.25, e: SOFT }], 0, (t, P) => (
    <>
      <Pin p={P(C.bukhara)} t={t} at={S(35) - 0.3} />
      <Chip {...P(C.bukhara)} text="بخارا" t={t} at={S(35) - 0.3} an="u" />
      {(() => { const a = P(C.bukhara), b = P([73, 27]), k = ramp(t, S(36), S(36) + 0.9, IO); return k > 0 && (
        <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
          <defs><marker id="ah" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="rgba(255,214,140,.95)" /></marker></defs>
          <line x1={a.x} y1={a.y} x2={lerp(a.x, b.x, k)} y2={lerp(a.y, b.y, k)} stroke="rgba(255,214,140,.9)" strokeWidth={5} strokeDasharray="16 10" markerEnd="url(#ah)" />
        </svg>); })()}
      <MapWord {...P([76.5, 28.6])} text="هند انگلیس" t={t} at={S(37)} fs={78} />
      <MapWord {...P([66.2, 33.6])} text="افغانستان" t={t} at={W(38, "افغانستان")} fs={78} color="#FFB09E" />
    </>
  ), { hi: (t) => [{ id: "india", a: ramp(t, S(37), S(37) + 0.6), tone: "rose" }, { id: "afghanistan", a: ramp(t, W(38, "افغانستان"), W(38, "افغانستان") + 0.5), tone: "red" }], borders: 0.3 }) },
  { a: S(39) - L, el: (t, a, b) => (
    <>
      <Desk />
      <div dir="rtl" style={{ position: "absolute", right: 60, top: 44 }}><Pill text={`جنگ دوم افغان و انگلیس · ${FA(1878)}–${FA(1880)}`} fs={32} /></div>
      <Print src="real/balahissar.jpg" x={560} y={430} w={760} h={500} rot={-3} k={ramp(t, a, a + 0.6)} caption={`کابل · ${FA(1879)}`} />
      <Print src="real/yaqub.jpg" x={1380} y={420} w={820} h={540} rot={2.5} k={ramp(t, S(40) - 0.1, S(40) + 0.5)} caption={`افسرهای انگلیسی در افغانستان · ${FA(1879)}`} />
      <Print src="real/sherpur.jpg" x={600} y={700} w={680} h={430} rot={2} k={ramp(t, W(41, "سربازها") - 0.1, W(41, "سربازها") + 0.5)} caption={`اردوگاه انگلیسی‌ها، کابل · ${FA(1879)}`} />
      <Print src="real/warriors.jpg" x={1320} y={720} w={720} h={520} rot={-2} k={ramp(t, W(41, "جاده‌ها") - 0.1, W(41, "جاده‌ها") + 0.5)} caption="مردان مسلح دره‌ی پیشاور" />
      <Dust t={t} n={24} a={0.3} />
    </>
  ) },
  { a: S(42) - L, el: (t, a, b) => hasRecon("03-merchants")
      ? <><Recon name="03-merchants" t={t} a={a} b={b} /><GoldLine t={t} at={W(43, "قمار")} text="قمار" fs={150} y={SH * 0.5} /></>
      : mapScene([{ t: a, lon: 67.6, lat: 37.4, s: 1.6 }, { t: S(43), lon: 68.6, lat: 35.6, s: 2.1, e: SOFT }, { t: S(44), lon: 68.8, lat: 35.4, s: 2.15, e: LIN }], 0.25, (tt, P) => {
          const u = ramp(tt, a + 0.2, S(43) + 0.4, IO);
          return (
            <>
              <Route P={P} pts={ROUTE.south.slice(0, 9)} u={u} />
              <Pin p={P(C.bukhara)} t={tt} at={a} />
              <Pin p={P(C.kabul)} t={tt} at={S(43) - 0.5} />
              <Chip {...P(C.kabul)} text="کابل" t={tt} at={S(43) - 0.4} an="r" />
              <GoldLine t={tt} at={W(43, "قمار")} text="قمار" fs={150} x={SW * 0.25} y={SH * 0.5} />
            </>
          );
        }, { borders: 0.3, hi: (tt) => [{ id: "afghanistan", a: 0.6, tone: "red" }] })(t) },
  { a: S(44) - L, el: (t: number) => AMBUSH_MAP(t) },
  // the ambush (user's Flow clip) on «راهزن‌ها می‌ریزن سرشون… تاجرها رو می‌گیرن», then the map again for «بار رو می‌برن»
  ...(hasRecon("04-ambush") ? [
    { a: S(46) - L, el: (t: number, a: number, b: number) => <Recon name="04-ambush" t={t} a={a} b={b} /> },
    { a: S(48) - L, el: (t: number) => AMBUSH_MAP(t) },
  ] : []),
  { a: S(49) - L, el: (t, a, b) => hasRecon("01-hideout") ? <Recon name="01-hideout" t={t} a={a} b={b} /> : <LanternGold t={t} a={a} b={b} src="real/nemat2.jpg" /> },

  /* ---------- 4 · the officer ---------- */
  { a: S(51) - L, el: mapScene([{ t: S(51) - L, lon: 69.6, lat: 34.42, s: 4.2 }, { t: S(54), lon: 69.4, lat: 34.42, s: 4.6, e: LIN }], 0.45, (t, P) => (
    <>
      <Pin p={P(C.sehbaba)} t={t} at={S(51)} />
      <Chip {...P(C.sehbaba)} text="اردوگاه برتن · سه‌بابا" t={t} at={S(51) + 0.2} an="u" />
      <Pin p={P(C.cave)} t={t} at={S(51)} red />
      <Suspect t={t} at={W(52, "سروان")} x={1360} y={150} w={460} name="سروان برتن" latin="Capt. Francis Charles Burton" role="افسر سیاسی · دره‌ی تِزین" src={PORT("p-burton")} pos="50% 30%" silhouette nameFs={56} />
      <Stamp x={1590} y={800} text="بی‌سپاه؟" t={t} at={S(53) + 1.2} tone="gold" fs={46} rot={-8} />
    </>
  ), { borders: 0.25 }) },
  { a: S(54) - L, el: (t, a, b) => <Forces t={t} a={a} b={b + 0.3} x1={W(54, "سپاه") + 0.55} x2={W(55, "گروه") + 0.6} one={S(56)} /> },
  { a: W(56, "گماشته") + 0.2, el: (t, a, b) => <Doc t={t} a={a} b={b} src="doc/page2.jpg" pw={2536} ph={3273} focus={[1300, 1240, 0.82]} focusAt={[a + 0.1, a + 1.6]} head={`دالتن · ${FA(1905)} · صفحه‌ی ۲`}
          hl={[{ at: a + 1.0, x: 480, y: 1167, w: 1653, h: 52, dur: 1.2 }]} />,
  },
  { a: S(57) - L, el: (t) => (
    <>
      <Plan t={t} c={{
        in: S(57) - L, bandits: S(57) + 0.1, gold: S(57) + 0.3, cut: W(58, "غلافی"),
        wounded: [W(58, "چهار"), W(58, "چهار") + 0.2, W(58, "چهار") + 0.4, W(58, "چهار") + 0.6],
        hiItems: [[W(58, "راهزن‌ها"), "bandits"], [W(58, "طلا"), "gold"], [W(58, "غلافی"), "sheath"], [W(59, "برتن"), "burton"]],
        enter: S(59) - 0.6, arrive: W(59, "وسط") + 0.4,
        film: [W(60, "تیراندازی") - 0.6, S(61) + 0.5], talk: [S(63), S(66) + 0.3], take: [S(66), W(67, "برمی‌گرده")], exit: W(67, "برمی‌گرده") - 0.2,
        zoom: [S(57), S(68), 1.06, 900, 580],
      }} />
      {/* if this were a film… */}
      <GoldLine t={t} at={S(60) + 0.1} text="اگه فیلم بود…" fs={70} y={70} out={S(61) + 0.5} />
      {/* he doesn't shoot — he talks */}
      {(() => { const k = ramp(t, W(62, "شلیک"), W(62, "شلیک") + 0.4), ko = ramp(t, S(64) - 0.2, S(64) + 0.2, IO); return k > 0 && ko < 1 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center", gap: 50, opacity: 1 - ko }}>
          <div style={{ position: "relative", fontFamily: FA_T, fontWeight: 900, fontSize: 72, color: "#FF8A74", opacity: k }}>شلیک
            <div style={{ position: "absolute", left: -10, right: -10, top: "55%", height: 7, background: "#E0483A", transform: `scaleX(${ramp(t, W(62, "شلیک") + 0.4, W(62, "شلیک") + 0.8)})`, transformOrigin: "100% 50%" }} /></div>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 72, color: GOLD, opacity: ramp(t, S(63), S(63) + 0.4) }}>حرف</div>
        </div>); })()}
      <GoldLine t={t} at={S(64)} text="مذاکره" fs={84} y={SH - 110} out={S(66)} />
      <GoldLine t={t} at={W(67, "بخش")} text="بخش بزرگی از گنج" fs={74} y={SH - 110} />
    </>
  ) },
  { a: S(68) - L, el: (t, a, b) => (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <Merchants t={t} at={a} stamp={{ text: "پس گرفتند", at: W(68, "تحویل") + 0.2, tone: "gold" }} />
    </div>
  ) },
  { a: S(69) - L, el: (t, a, b) => {
    const box: [number, number, number, number] = [SW / 2 - 540, 0, 1080, SH];
    const h1 = inShot(1782, 1781, box, 0.405, 0.22, t, a, b), h2 = inShot(1782, 1781, box, 0.59, 0.22, t, a, b);
    return (
      <>
        {shot("real/armlet.jpg", { box })(t, a, b)}
        <Leader t={t} at={W(71, "شیردالن")} px={h1[0]} py={h1[1]} tx={330} ty={200} text="شیردال" />
        <Leader t={t} at={W(71, "شیردالن") + 0.2} px={h2[0]} py={h2[1]} tx={1590} ty={200} text="شیردال" />
        <Chip x={SW / 2} y={SH - 90} text="بازوبندِ جفت" t={t} at={W(70, "بازوبندهای")} an="c" out={W(71, "شیردالن")} />
      </>
    );
  } },
  { a: S(72) - L, el: (t, a, b) => (
    <>
      {hasRecon("20-museum-gallery")
        ? <><MuseumShot t={t} a={a} b={b} src={assetFile("20-museum-gallery")!} fit="cover" drift={[0, 0, 0.03]} /><div style={{ position: "absolute", inset: 0, background: "rgba(11,7,5,.45)" }} /></>
        : <Desk />}
      <div style={{ position: "absolute", left: 170, top: 290 }}>
        <div dir="rtl" style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 36, color: INK, opacity: 0.85 }}>بعد از چهار سال</div>
        <div style={{ display: "inline-block", fontFamily: FA_T, fontWeight: 900, fontSize: 210, lineHeight: 1.1, ...goldText }}>{FA(Math.round(lerp(1880, 1884, ramp(t, W(72, "چهار"), W(72, "چهار") + 1.4, IO))))}</div>
      </div>
      <CaseFile t={t} a={W(72, "می‌فروشتش") - 0.2} b={1e9} title="فروش بازوبند" pill="سند فروش" x={960} w={800} h={520} rows={[
        { label: "فروشنده", at: W(72, "می‌فروشتش") + 0.3, v: "سروان برتن" },
        { label: "خریدار", at: W(72, "لندن"), v: "موزه‌ی ساوث کنزینگتون، لندن" },
        { label: "قیمت", at: W(73, "هزار"), v: <span style={{ color: GOLD }}>{FAN(1000)} پوند</span> },
      ]} stamps={[{ text: FA(1884), at: S(73) + 0.6, x: 640, y: 430, tone: "gold", rot: -8, fs: 54 }]} />
    </>
  ) },
  { a: S(74) - L, el: (t, a, b) => (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <Suspect t={t} at={a} x={SW / 2 - 240} y={120} w={480} name="سروان برتن" latin="Capt. F. C. Burton" role="قهرمانِ اون شب" src={PORT("p-burton")} pos="50% 30%" silhouette nameFs={58} />
      <Stamp x={SW / 2 - 300} y={330} text="قهرمان" t={t} at={W(74, "قهرمانِ") + 0.3} tone="gold" fs={58} rot={-12} />
      {(() => { const k = ramp(t, W(74, "سهم"), W(74, "سهم") + 0.6); return k > 0 && (
        <div style={{ position: "absolute", left: SW / 2 + 300, top: 420, width: 300, height: 300, borderRadius: 24, overflow: "hidden", opacity: k, transform: `translateY(${(1 - k) * 30}px)`, border: "2px solid rgba(242,184,96,.8)", boxShadow: "0 20px 50px rgba(0,0,0,.7)" }}>
          <Img src={img("real/armlet.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "6px 0 10px", textAlign: "center", background: "rgba(14,8,5,.85)", fontFamily: FA_T, fontWeight: 900, fontSize: 38, color: GOLD }}>سهم خودش</div>
        </div>); })()}
    </div>
  ) },
  { a: S(75) - L, el: (t, a, b) => (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(28,17,8,.55) 0%, rgba(8,5,3,.86) 75%)" }}>
      <Suspect t={t} at={a + 0.1} x={150} y={120} w={460} name="دزد بعدی" role={PORT("p-goldsmith") ? "زرگر راولپندی" : "؟"} src={PORT("p-goldsmith")} pos="50% 35%" silhouette nameFs={58} />
      <CaseFile t={t} a={S(76) - 0.3} b={1e9} title="مشخصات" pill="پرونده‌ی شماره‌ی ۱" x={820} w={940} h={520} rows={[
        { label: "تفنگ", at: W(76, "تفنگ"), v: <span style={{ color: "#FF8A74" }}>نداشت</span> },
        { label: "مخفیگاه", at: W(76, "مخفیگاه"), v: <span style={{ color: "#FF8A74" }}>نداشت</span> },
        { label: "ابزار", at: W(77, "کارگاه"), v: <span style={{ color: GOLD }}>کارگاه زرگری</span> },
      ]} />
    </div>
  ) },
  { a: LIKE_A, el: (t, a, b) => <LikeSub t={t} a={a} b={b} /> },

  /* ---------- 5 · the forgers ---------- */
  { a: S(78) - L, el: mapScene([{ t: S(78) - L, lon: 70.3, lat: 34.2, s: 2.6 }, { t: S(79), lon: 71.6, lat: 33.9, s: 2.3, e: SOFT }, { t: S(81), lon: 72.4, lat: 33.8, s: 2.6, e: LIN }], 0, (t, P) => {
      const r = P(C.rawalpindi);
      return (
        <>
          <Route P={P} pts={ROUTE.east} u={ramp(t, S(78) - 0.1, W(78, "راولپندی") + 0.4, IO)} />
          <Pin p={P(C.peshawar)} t={t} at={S(78) + 0.6} />
          <Chip {...P(C.peshawar)} text="پیشاور" t={t} at={S(78) + 0.7} an="u" />
          <Pin p={r} t={t} at={W(78, "راولپندی") + 0.3} />
          <Chip {...r} text="راولپندی" t={t} at={W(78, "راولپندی") + 0.3} an="u" big />
          <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
            {[0, 1, 2, 3].map((i) => { const u = cl((t - W(80, "می‌پیچه") - i * 0.55) / 2.4); return u > 0 && u < 1 && <circle key={i} cx={r.x} cy={r.y} r={30 + 520 * SOFT(u)} fill="none" stroke={`rgba(255,214,140,${0.75 * (1 - u)})`} strokeWidth={3} />; })}
          </svg>
          <Chip x={SW / 2} y={SH - 110} text="«گنج هخامنشی اومده بازار!»" t={t} at={W(80, "گنج")} an="c" big />
        </>
      );
    }, { hi: (t) => [{ id: "india", a: 0.35 * ramp(t, S(79), S(79) + 0.6), tone: "rose" }], borders: 0.3 }) },
  ...(hasRecon("07-bazaar") ? [{ a: S(79) - L, el: (t: number, a: number, b: number) => <Recon name="07-bazaar" t={t} a={a} b={b} /> }, { a: S(80) - L, el: mapScene([{ t: S(80) - L, lon: 72.4, lat: 33.8, s: 2.6 }, { t: S(81), lon: 72.5, lat: 33.8, s: 2.7, e: LIN }], 0, (t, P) => {
      const r = P(C.rawalpindi);
      return (<><Pin p={r} t={t} at={0} /><Chip {...r} text="راولپندی" t={t} at={0} an="u" big />
        <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>{[0, 1, 2, 3].map((i) => { const u = cl((t - W(80, "می‌پیچه") - i * 0.55) / 2.4); return u > 0 && u < 1 && <circle key={i} cx={r.x} cy={r.y} r={30 + 520 * SOFT(u)} fill="none" stroke={`rgba(255,214,140,${0.75 * (1 - u)})`} strokeWidth={3} />; })}</svg>
        <Chip x={SW / 2} y={SH - 110} text="«گنج هخامنشی اومده بازار!»" t={t} at={W(80, "گنج")} an="c" big /></>);
    }) }] : []),
  { a: S(81) - L, el: (t, a, b) => (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <div dir="rtl" style={{ position: "absolute", right: 60, top: 44 }}><Pill text="خریدارها" fs={32} /></div>
      <Suspect t={t} at={W(82, "الکساندر") - 0.3} x={1020} y={120} w={480} name="الکساندر کانینگهام" latin="Gen. Sir Alexander Cunningham" role="رئیس باستان‌شناسی هند" src="real/cunningham.jpg" pos="50% 22%" nameFs={46} />
      <Suspect t={t} at={W(83, "آگوستوس") - 0.3} x={420} y={120} w={480} name="آگوستوس فرانکس" latin="Sir A. W. Franks" role="کارشناس موزه‌ی بریتانیا" src="real/franks.jpg" pos="50% 30%" nameFs={46} />
      <Chip x={660} y={SH - 60} text="از طریق دلال‌ها" t={t} at={W(83, "دلال‌ها")} an="c" />
    </div>
  ) },
  { a: S(84) - L, el: (t, a, b) => {
    // one armlet becomes two: the original slides right, its copy appears on the left (no overlap)
    const k2 = ramp(t, W(86, "دو") - 0.2, W(86, "دو") + 0.9, SOFT);
    return (
      <div style={{ position: "absolute", inset: 0, background: "#050302" }}>
        <Suspect t={t} at={a + 0.05} x={110} y={140} w={420} name="دلال‌ها" role="راولپندی" src={PORT("p-dealer")} pos="50% 35%" silhouette out={S(85) + 0.2} nameFs={56} />
        <div style={{ position: "absolute", left: lerp(SW / 2 - 450, 990, k2), top: 90, width: 900, height: 900, opacity: ramp(t, S(85) - 0.2, S(85) + 0.4) }}>
          <MuseumShot t={t} a={S(85)} b={b} src="real/armlet.jpg" fit="contain" box={[0, 0, 900, 900]} drift={[0, 0, 0.02]} />
        </div>
        {k2 > 0 && <div style={{ position: "absolute", left: lerp(SW / 2 - 450, 30, k2), top: 90, width: 900, height: 900, opacity: k2 * 0.95, filter: "saturate(1.5) hue-rotate(5deg) contrast(.85) brightness(1.05)" }}>
          <MuseumShot t={t} a={S(85)} b={b} src="real/armlet.jpg" fit="contain" box={[0, 0, 900, 900]} drift={[0, 0, 0.02]} />
        </div>}
        <GoldLine t={t} at={W(86, "دو") + 0.2} text={`چرا ${FA(2)} تا نباشه؟`} fs={84} y={SH - 80} />
      </div>
    );
  } },
  { a: S(87) - L, el: (t, a, b) => hasRecon("06-goldsmith") ? <Recon name="06-goldsmith" t={t} a={a} b={b} /> : <Bench t={t} a={a} /> },
  { a: S(89) - L, el: (t, a, b) => (
    <Doc t={t} a={a} b={b} src="doc/page4.jpg" pw={2537} ph={3270} focus={[1300, 1030, 0.92]} focusAt={[a + 0.1, a + 1.6]} head={`دالتن · ${FA(1905)} · صفحه‌ی ۴`}
      hl={[{ at: W(89, "کپی‌ها"), x: 540, y: 960, w: 1616, h: 50, dur: 1.2 }, { at: W(89, "کپی‌ها") + 1.2, x: 540, y: 1011, w: 817, h: 50, dur: 0.8 }]}
      caption={{ at: W(89, "فرانکس") - 0.3, text: <>اول <span style={{ color: "#FF8A74" }}>کپی‌ها</span> رفتن پیش خریدار؛ <span style={{ color: GOLD }}>اصلی‌ها</span> رو نگه داشتن</> }} />
  ) },
  { a: S(90) - L, el: (t, a, b) => <Compare t={t} a={a} b={b} src="real/armlet.jpg" loupe={S(90) + 0.3} verdict={W(92, "بدله")} leftAt={S(91)} /> },
  { a: S(93) - L, el: (t, a, b) => (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <Suspect t={t} at={a + 0.05} x={SW / 2 - 240} y={110} w={480} name="آگوستوس فرانکس" latin="Sir A. W. Franks" role="کارشناس موزه‌ی بریتانیا" src="real/franks.jpg" pos="50% 30%" nameFs={46} />
      <Stamp x={SW / 2 + 400} y={800} text="بدل‌ها رو خرید" t={t} at={S(95)} tone="red" fs={58} rot={-9} />
      <GoldLine t={t} at={S(93) + 0.2} text="عجیب‌ترین حرکت پرونده" fs={60} y={60} out={S(95)} />
    </div>
  ) },
  { a: S(96) - L, el: (t, a, b) => (
    <Doc t={t} a={a} b={b} src="doc/page4.jpg" pw={2537} ph={3270} focus={[1340, 1220, 0.95]} focusAt={[a - 1, a + 0.4]} head={`دالتن · ${FA(1905)} · صفحه‌ی ۴`}
      hl={[{ at: W(96, "قیمتی"), x: 1357, y: 1167, w: 799, h: 50, dur: 0.7 }, { at: W(96, "قیمتی") + 0.7, x: 540, y: 1218, w: 728, h: 48, dur: 0.8 },
        { at: S(97) + 0.2, x: 540, y: 1272, w: 1616, h: 50, dur: 1.0 }, { at: S(97) + 1.2, x: 540, y: 1323, w: 975, h: 50, dur: 0.8 }]}
      caption={{ at: W(96, "طلا"), text: <>کمی بالاتر از <span style={{ color: GOLD }}>قیمت طلا</span></> }} />
  ) },
  { a: S(98) - L, el: (t, a, b) => (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 40% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <Suspect t={t} at={a} x={130} y={120} w={440} name="آگوستوس فرانکس" src="real/franks.jpg" pos="50% 30%" role="چرا؟" nameFs={44} />
      <CaseFile t={t} a={a + 0.2} b={1e9} title="انگیزه؟" x={700} w={1100} h={560} rows={[
        { label: "حدس ۱", at: S(99), v: "دلال‌ها رو نگه داره تا اصل‌ها رو هم بیارن" },
        { label: "حدس ۲", at: S(100), v: "بفهمه دقیقاً با چی طرفه" },
        { label: "جواب", at: S(101), v: "؟" },
      ]} stamps={[{ text: "ثبت نشده", at: W(101, "ثبت") + 0.2, x: 560, y: 470, rot: -8, fs: 60 }]} />
    </div>
  ) },
  { a: S(102) - L, el: (t, a, b) => <Wall t={t} a={a} b={b} doubt={S(104)} doubt2={W(105, "قاطی")} /> },
  { a: S(106) - L, el: (t, a, b) => (
    <Doc t={t} a={a} b={b} src="doc/page4.jpg" pw={2537} ph={3270} focus={[1700, 2085, 1.0]} focusAt={[W(106, "جمله"), S(107) + 0.2]} head={`ا. م. دالتن · فهرست گنج جیحون · ${FA(1905)}`}
      hl={[{ at: S(107) + 0.1, x: 1485, y: 2010, w: 671, h: 50, dur: 0.6 }, { at: S(107) + 0.7, x: 1272, y: 2061, w: 884, h: 50, dur: 0.8 }, { at: S(107) + 1.5, x: 1272, y: 2112, w: 243, h: 50, dur: 0.4 }]}
      caption={{ at: S(107) + 0.2, text: <>«این گنج از <span style={{ color: GOLD }}>جاهای بدنامی</span> گذشته»</> }} />
  ) },
  { a: S(108) - L, el: (t, a, b) => <Duel t={t} a={a} b={b} left={S(108) + 0.2} leftQuote={W(108, "بخش") - 0.1} right={S(109)} open={S(111)} /> },

  /* ---------- 6 · the treasure ---------- */
  { a: S(112) - L, el: (t, a, b) => {
    const on = ramp(t, a + 0.3, a + 2.5, SOFT);
    return <div style={{ position: "absolute", inset: 0, background: "#000" }}><div style={{ position: "absolute", inset: 0, opacity: on }}>{shot("real/pxl3.jpg", { fit: "contain", drift: [0, 0, 0.04], box: [SW / 2 - 600, 0, 1200, SH] })(t, a, b)}</div></div>;
  } },
  { a: S(113) - L, el: (t, a, b) => {
    const box: [number, number, number, number] = [0, 0, SW, SH];
    const hp = inShot(1987, 1589, box, 0.14, 0.56, t, a, b), dr = inShot(1987, 1589, box, 0.59, 0.16, t, a, b), sat = inShot(1987, 1589, box, 0.69, 0.22, t, a, b);
    return (
      <>
        {shot("real/chariot.jpg", { box })(t, a, b)}
        <Leader t={t} at={W(114, "اسب")} px={hp[0]} py={hp[1]} tx={150} ty={300} text={`${FA(4)} اسب`} />
        <Leader t={t} at={W(114, "ارابه‌ران")} px={dr[0]} py={dr[1]} tx={720} ty={110} text="ارابه‌ران" />
        <Leader t={t} at={W(114, "آدم")} px={sat[0]} py={sat[1]} tx={1640} ty={150} text="آدم مهم" />
      </>
    );
  } },
  { a: S(115) - L, el: (t, a, b) => (
    <>
      {shot("real/nemat1.jpg", { fit: "contain", box: [SW / 2 - 640, 0, 1280, SH], drift: [0, 0, 0.03] })(t, a, b)}
      {(() => { const k = ramp(t, W(115, "اندازه‌ی"), W(115, "اندازه‌ی") + 0.8); return k > 0 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", opacity: k }}>
          <svg width={620} height={50} style={{ display: "block", margin: "0 auto" }}><line x1={10} y1={25} x2={10 + 600 * k} y2={25} stroke={GOLD} strokeWidth={4} /><line x1={10} y1={8} x2={10} y2={42} stroke={GOLD} strokeWidth={4} /><line x1={10 + 600 * k} y1={8} x2={10 + 600 * k} y2={42} stroke={GOLD} strokeWidth={4} /></svg>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 64, color: GOLD, marginTop: 6 }}>حدود {FA(19)} سانتی‌متر · اندازه‌ی کف دست</div>
        </div>); })()}
    </>
  ) },
  { a: S(116) - L, el: (t, a, b) => (
    <>
      {shot("real/room1.jpg", { fit: "cover", drift: [-20, 0, 0.035] })(t, a, b)}
      {(() => { const k = ramp(t, S(117), S(117) + 0.6); const n = Math.round(lerp(1, 51, ramp(t, S(117), S(117) + 1.6, OUT))); return k > 0 && (
        <div dir="rtl" style={{ position: "absolute", right: 120, top: 120, textAlign: "center", opacity: k, padding: "10px 50px 20px", borderRadius: 30, background: "rgba(14,8,5,.85)", border: "1.5px solid rgba(242,184,96,.7)" }}>
          <div style={{ display: "inline-block", fontFamily: FA_T, fontWeight: 900, fontSize: 170, lineHeight: 1.15, ...goldText }}>{FA(n)}</div>
          <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 44, color: INK }}>پلاک طلا</div>
        </div>); })()}
    </>
  ) },
  { a: S(119) - L, el: (t, a, b) => (
    <>
      {shot("real/dyn2.jpg", { fit: "contain", box: [SW / 2 - 470, 0, 940, SH], drift: [0, -10, 0.03] })(t, a, b)}
      <Stamp x={SW - 330} y={300} text="نه برای شاه" t={t} at={W(119, "پادشاه") + 0.2} fs={58} rot={-8} />
      <GoldLine t={t} at={S(120)} text="نذری" fs={120} x={330} y={SH * 0.45} />
      <Chip x={330} y={SH * 0.45 + 120} text="هدیه برای یه معبد" t={t} at={W(121, "معبد") - 0.2} an="c" />
    </>
  ) },
  { a: S(122) - L, el: mapScene([{ t: S(122) - L, lon: 68.9, lat: 37.3, s: 3.2 }, { t: S(124), lon: 68.75, lat: 37.15, s: 4.2, e: SOFT }, { t: S(125), lon: 68.7, lat: 37.12, s: 4.4, e: LIN }], 0, (t, P) => (
    <>
      <Pin p={P(C.find)} t={t} at={S(122)} />
      <Chip {...P(C.find)} text="محل کشف" t={t} at={S(122) + 0.1} an="l" />
      <Pin p={P(C.temple)} t={t} at={W(122, "معبد")} />
      <Chip {...P(C.temple)} text="تخت سنگین · معبد رود جیحون" t={t} at={W(122, "معبد") + 0.1} an="r" big />
      <Print src="real/temple.jpg" x={1560} y={760} w={460} h={400} rot={2} k={ramp(t, S(123), S(123) + 0.6)} caption="نقشه‌ی معبد" fit="contain" sepia={0.1} />
    </>
  ), { rivers: (t) => 0.5 + 0.5 * ramp(t, W(123, "رود"), W(123, "رود") + 0.6), borders: 0.2 }) },
  { a: S(125) - L, el: (t, a, b) => hasRecon("02-riverbank") ? <Recon name="02-riverbank" t={t} a={a} b={b} /> : <BankCut t={t} fall={W(126, "ریختن") - 0.4} glint={W(126, "پس") - 0.2} many={W(126, "پس") + 0.4} /> },

  /* ---------- 7 · the missing ---------- */
  { a: S(127) - L, el: (t, a, b) => shot("real/gallery.jpg", { fit: "cover", drift: [0, 0, 0.03] })(t, a, b) },
  { a: S(128) - L, el: (t, a, b) => (
    <>
      <Coins t={t} a={a} b={b} c200={S(129)} c1500={W(130, "هزار")} lose={S(131) + 0.3} />
      <Chip x={420} y={160} text={`حدود ${FA(180)} شیء`} t={t} at={S(128) + 0.1} an="c" big out={S(130)} />
    </>
  ) },
  { a: S(132) - L, el: mapScene([{ t: S(132) - L, lon: 71.2, lat: 34.0, s: 2.0 }, { t: S(136), lon: 71.3, lat: 34.0, s: 2.15, e: LIN }], 0.2, (t, P) => (
    <>
      <Route P={P} pts={[...ROUTE.south.slice(8), ...ROUTE.east.slice(1)]} u={1} a={0.55} head={false} />
      <Pin p={P(C.cave)} t={t} at={S(132)} red />
      <Chip {...P(C.cave)} text="مخفیگاه؟" t={t} at={S(132)} an="u" big red />
      <Pin p={P(C.rawalpindi)} t={t} at={S(133)} red />
      <Chip {...P(C.rawalpindi)} text="بازار راولپندی؟" t={t} at={S(133)} an="u" big red />
      <Chip {...P(C.rawalpindi)} text="کوره‌ی زرگر؟" t={t} at={S(134)} an="d" big red />
      <GoldLine t={t} at={S(135)} text="هیچ‌کس نمی‌دونه" fs={80} y={SH - 100} />
    </>
  ), { borders: 0.3 }) },
  { a: S(136) - L, el: mapScene([{ t: S(136) - L, lon: 50, lat: 44, s: 0.6 }, { t: S(137), lon: 34.5, lat: 45, s: 0.43, e: SOFT }, { t: S(139), lon: 34.5, lat: 45, s: 0.43, e: LIN }], 0, (t, P) => {
      const lo = P(C.london), du = P(C.dushanbe), k = ramp(t, W(137, "فرستاد") - 0.3, W(137, "فرستاد") + 1.6, IO);
      return (
        <>
          <Pin p={du} t={t} at={W(136, "تاجیکستان")} />
          <Chip {...du} text={`دوشنبه · ${FA(2007)}`} t={t} at={W(136, "تاجیکستان") + 0.1} an="u" big />
          <Chip x={du.x} y={du.y + 40} text="«باید برگرده»" t={t} at={W(136, "برگرده") - 0.2} an="d" out={S(137) + 0.4} />
          <Pin p={lo} t={t} at={S(137)} />
          <Chip {...lo} text={`لندن · ${FA(2013)}`} t={t} at={S(137)} an="u" big />
          {k > 0 && <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
            <path d={`M${lo.x},${lo.y} Q${(lo.x + du.x) / 2},${Math.min(lo.y, du.y) - 260} ${du.x},${du.y}`} fill="none" stroke="rgba(255,214,140,.95)" strokeWidth={5} strokeDasharray={`${2400 * k} 4000`} />
          </svg>}
          <Print src="real/tjmuseum.jpg" x={1450} y={780} w={600} h={400} rot={-2} k={ramp(t, S(138) - 0.2, S(138) + 0.5)} caption="موزه‌ی ملی تاجیکستان، دوشنبه" />
          <Stamp x={1590} y={700} text="کپی" t={t} at={W(138, "کپی") + 0.2} fs={74} rot={-10} />
        </>
      );
    }, { hi: (t) => [{ id: "tajikistan", a: ramp(t, W(136, "تاجیکستان"), W(136, "تاجیکستان") + 0.6), tone: "gold" }, { id: "uk", a: ramp(t, S(137), S(137) + 0.6), tone: "gold" }], borders: 0.25 }) },
  { a: S(139) - L, el: (t, a, b) => {
    const kl = ramp(t, a, a + 0.5), kr = ramp(t, S(140) - 0.1, S(140) + 0.4);
    const panel = (x: number, src: string, k: number, pill: string, red: boolean, cap: string) => (
      <div style={{ position: "absolute", left: x, top: 140, width: 840, height: 760, borderRadius: 26, overflow: "hidden", opacity: k, transform: `translateY(${(1 - k) * 30}px)`, border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 24px 60px rgba(0,0,0,.65)" }}>
        <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(.15) contrast(1.05)" }} />
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center" }}><Pill text={pill} fs={40} red={red} /></div>
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "10px 0 16px", textAlign: "center", background: "rgba(14,8,5,.85)", fontFamily: FA_T, fontWeight: 900, fontSize: 48, color: INK }}>{cap}</div>
      </div>
    );
    return (
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
        {panel(1000, "real/gallery.jpg", kl, "اصل", false, "لندن")}
        {panel(80, "real/tjmuseum.jpg", kr, "بدل", true, "دوشنبه")}
        <GoldLine t={t} at={W(141, "بدل") - 0.3} text={`${FA(130)} سال بعد، هنوز بدل`} fs={62} y={SH - 70} />
      </div>
    );
  } },

  /* ---------- 8 · the open file ---------- */
  { a: S(142) - L, el: (t, a, b) => (
    <>
      <Questions t={t} a={a} b={b + 0.4} q={[S(143), S(144), S(145)]} owners={[S(146), S(147), S(148)]} open={W(142, "بازه")} />
      <CommentIcon t={t} at={S(149)} x={300} y={540} />
    </>
  ) },
  { a: S(150) - L, el: (t, a, b) => (
    <>
      {hasRecon("01-hideout") ? <Recon name="01-hideout" t={t} a={a} b={b} /> : <LanternGold t={t} a={a} b={b + 2} src="real/chopped.jpg" />}
      <GoldLine t={t} at={S(150) + 0.2} text={`${FA(1880)}`} fs={120} x={SW * 0.2} y={SH * 0.5} out={S(151)} />
      {(() => { const k = ramp(t, S(151), S(151) + 2.2, IO); return k > 0 && <GoldLine t={t} at={S(151)} text={FA(Math.round(lerp(1880, 2026, k)))} fs={120} x={SW * 0.2} y={SH * 0.5} out={S(153)} />; })()}
      {/* the fade to black after the last word */}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: ramp(t, E(153) + 0.2, E(153) + 1.4, SOFT) }} />
    </>
  ) },
];
/* ---------- round-2 shots (videos/74/flow-prompts-2.md): each cuts in only when its file exists ---------- */
{
  const orig = (a: number) => SCENES.find((s) => Math.abs(s.a - a) < 1e-6)!.el;
  const clip = (name: string, extra?: (t: number) => React.ReactNode, offset = 0, a0?: number) => (t: number, a: number, b: number) => (
    <><Recon name={name} t={t} a={a0 ?? a} b={b} offset={offset} />{extra?.(t)}</>
  );
  const X: Sc[] = [];
  if (hasRecon("19-achaemenid-goldsmiths")) X.push({ a: W(5, "زرگرهای") - 0.1, el: clip("19-achaemenid-goldsmiths", (t) => <GoldLine t={t} at={W(5, "هخامنشی")} text="زرگرهای هخامنشی" fs={96} y={SH - 130} />) });
  if (hasRecon("09-servant")) X.push({ a: S(51) - L, el: clip("09-servant") }, { a: S(52) - L, el: orig(S(51) - L) });
  if (hasRecon("10-ride-out")) X.push({ a: S(54) - L, el: clip("10-ride-out", (t) => <GoldLine t={t} at={W(56, "دو")} text={`فقط ${FA(2)} گماشته`} fs={84} y={SH - 120} />) });
  if (hasRecon("11-parley")) X.push({ a: S(63) - L, el: clip("11-parley", (t) => <GoldLine t={t} at={S(64)} text="مذاکره" fs={90} y={SH - 120} out={S(66) - 0.2} />) }, { a: S(66) - L, el: orig(S(57) - L) });
  if (hasRecon("12-return")) X.push({ a: S(66) - L + 0.001, el: clip("12-return", (t) => <GoldLine t={t} at={W(67, "بخش")} text="بخش بزرگی از گنج" fs={84} y={SH - 120} />) });
  if (hasRecon("13-handover")) X.push({ a: S(68) - L, el: clip("13-handover", undefined, 0, S(68) - L) }, { a: S(69) - L, el: clip("13-handover", undefined, 0, S(68) - L) }, { a: S(70) - L, el: orig(S(69) - L) });
  if (hasRecon("14-dealers")) X.push({ a: S(84) - L, el: clip("14-dealers") }, { a: S(86) - L, el: orig(S(84) - L) });
  if (hasRecon("15-franks")) X.push({ a: S(90) - L, el: clip("15-franks") }, { a: S(92) - L, el: (t, a, b) => <Compare t={t} a={a} b={b} src="real/armlet.jpg" loupe={a + 0.05} verdict={W(92, "بدله") + 0.25} leftAt={a} /> });
  if (hasRecon("16-offering")) X.push(
    { a: S(120) - L, el: clip("16-offering", (t) => <GoldLine t={t} at={S(120)} text="نذری" fs={120} y={SH - 140} />) },
    { a: S(124) - L, el: clip("16-offering", undefined, 3.5) },
  );
  if (hasRecon("17-coins")) X.push({ a: S(130) - L, el: clip("17-coins", (t) => <GoldLine t={t} at={W(130, "هزار")} text={`${FAN(1500)} سکه`} fs={110} y={SH - 140} />) }, { a: S(131) - L, el: orig(S(128) - L) });
  if (hasRecon("18-furnace")) X.push({ a: S(134) - L, el: clip("18-furnace", (t) => <GoldLine t={t} at={S(135)} text="هیچ‌کس نمی‌دونه" fs={80} y={SH - 110} />) });
  SCENES.push(...X);
}
SCENES.sort((p, q) => p.a - q.a);

export const V74: React.FC<{ silent?: boolean }> = ({ silent = false }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let i = 0;
  while (i < SCENES.length - 1 && SCENES[i + 1].a <= t) i++;
  const sc = SCENES[i], b = SCENES[i + 1]?.a ?? END;
  const bd = BACKDROPS.find(([x, y]) => t >= x && t < y);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {bd && <Backdrop t={t} keys={bd[2]} />}
      {sc.el(t, sc.a, b)}
      <Grain f={f} a={0.06} />
      {!silent && <Audio src={staticFile("v74/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};
