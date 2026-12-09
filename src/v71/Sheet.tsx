import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { K, Dots, FinishDefs, FinishTop } from "./ink70";
import { EX, RichMan, RichHead, Beggar, BeggarHead, Dealer, DealerHead, Hand, BrassCoin, GoldCoin, GoldSack, Bowl, Loupe, R_FOOT, B_SEAT, D_FOOT } from "./cast";
import type { Ex, HandK } from "./cast";
import { SetDefs, StreetA, StreetB, MatClose, GROUND_Y, BeggarX } from "./sets";

// v71 design sheet (approval step 2): cast, expression heads, hands, sets, props and the locked palette.
export const FA_T = "Estedad", FA_UI = "Vazirmatn";
if (typeof window !== "undefined") {
  const h = delayRender("v71 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) => new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff))),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}
const PAPER = "#f3e6cc", GOLD = "#F2B860", SHADOW = "0 3px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)";
const place = (x: number, y: number, s: number, fy: number) => `translate(${x} ${y}) scale(${s}) translate(-500 ${-fy})`;
const head = (x: number, y: number, s: number) => `translate(${x} ${y}) scale(${s}) translate(-500 -470)`;

const Label: React.FC<{ x: number; y: number; t: string; sub?: string; size?: number }> = ({ x, y, t, sub, size = 40 }) => (
  <div dir="rtl" style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,0)", textAlign: "center", whiteSpace: "nowrap" }}>
    <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: size, color: K.ink, lineHeight: 1.3 }}>{t}</div>
    {sub && <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: size * 0.62, color: K.fine }}>{sub}</div>}
  </div>
);
const Title: React.FC<{ t: string; sub?: string }> = ({ t, sub }) => (
  <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 46, textAlign: "center" }}>
    <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 62, color: K.ink }}>{t}</div>
    {sub && <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: K.fine, marginTop: 4 }}>{sub}</div>}
  </div>
);
const Paper: React.FC<{ children: React.ReactNode; html?: React.ReactNode }> = ({ children, html }) => (
  <AbsoluteFill style={{ background: PAPER }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <SetDefs />
      <Dots x={0} y={0} w={1080} h={1920} n={500} s={9001} r={1.4} c="#d8c39c" />
      {children}
    </svg>
    {html}
  </AbsoluteFill>
);
/* a sample caption in the v69 style: white words, the keyword in gold, black soft shadow */
const CaptionSample: React.FC<{ words: [string, boolean][]; top?: number }> = ({ words, top = 1330 }) => (
  <div dir="rtl" style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 64, lineHeight: 1.35 }}>
    {words.map(([w, kw], j) => <span key={j} style={{ color: kw ? GOLD : "#fff", textShadow: SHADOW, margin: "0 8px", display: "inline-block" }}>{w}</span>)}
  </div>
);

/* ---------- page 1: the cast ---------- */
const PALETTE: [string, string][] = [[K.cobalt, "آبی کبالت"], [K.skin, "پوست"], [K.cream, "کرم"], [K.lilac, "یاسی"], [K.red, "قرمز"], [K.gold, "طلایی"]];
const PageCast: React.FC = () => (
  <Paper html={<>
    <Title t="سکه‌ی برنجی · شخصیت‌ها" sub="سه هیکل متفاوت: درشت، لاغر، کوتاه" />
    <Label x={220} y={1470} t="ثروتمند" sub="درشت · کلاه پوستی" size={40} />
    <Label x={590} y={1470} t="گدا" sub="لاغر · ریش سفید" size={40} />
    <Label x={910} y={1470} t="عتیقه‌فروش" sub="کوتاه · عینک طلایی" size={38} />
    <Label x={540} y={1590} t="پالت قفل‌شده" sub="پوست فقط یک سایه و یک روشن دارد" size={36} />
    {PALETTE.map(([c, n], i) => <div key={i} dir="rtl" style={{ position: "absolute", left: 90 + i * 180 - 60, top: 1810, width: 120, textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 24, color: K.ink }}>{n}<div style={{ fontSize: 18, color: K.fine }}>{c}</div></div>)}
  </>}>
    <g transform={place(225, 1450, 0.56, R_FOOT)}><RichMan ex={EX.smug} tilt={-3} /></g>
    <g transform={place(590, 1450, 0.46, B_SEAT + 60)}><Beggar ex={EX.smile} bowl={<g transform="translate(500 1720)"><Bowl /></g>} /></g>
    <g transform={place(915, 1450, 0.56, D_FOOT)}><Dealer ex={EX.neutral} /></g>
    {PALETTE.map(([c], i) => (
      <g key={i}>
        <circle cx={90 + i * 180} cy={1740} r={56} fill={c} />
        {i === 1 && <><circle cx={90 + i * 180 - 40} cy={1780} r={20} fill={K.skinD} /><circle cx={90 + i * 180 + 40} cy={1780} r={20} fill={K.skinL} /></>}
      </g>
    ))}
  </Paper>
);

/* ---------- pages 2–4: expression heads + hands ---------- */
type HeadSpec = { ex: Ex; n: string; tilt?: number };
const HeadsPage: React.FC<{ title: string; sub: string; who: "rich" | "beggar" | "dealer"; heads: HeadSpec[]; hands: { k: HandK; lit: boolean; n: string; prop?: React.ReactNode; ring?: boolean; rot?: number }[] }> = ({ title, sub, who, heads, hands }) => {
  const H = who === "rich" ? RichHead : who === "beggar" ? BeggarHead : DealerHead;
  const cell = (i: number): [number, number] => [190 + (i % 3) * 350, 500 + Math.floor(i / 3) * 600];
  return (
    <Paper html={<>
      <Title t={title} sub={sub} />
      {heads.map((h, i) => <Label key={i} x={cell(i)[0]} y={cell(i)[1] + 255} t={h.n} size={34} />)}
      {hands.map((h, i) => <Label key={`h${i}`} x={160 + i * 253} y={1800} t={h.n} size={28} />)}
    </>}>
      {heads.map((h, i) => <g key={i} transform={`${head(cell(i)[0], cell(i)[1], who === "dealer" ? 0.52 : 0.55)} rotate(${h.tilt ?? 0} 500 760)`}><H ex={h.ex} /></g>)}
      {hands.map((h, i) => (
        <g key={`h${i}`} transform={`translate(${160 + i * 253} 1480) rotate(${h.rot ?? 0} 0 90) scale(1.55)`}>
          <Hand k={h.k} c={h.lit ? K.skin : K.skinD} s={8001 + i * 200} ring={h.ring} prop={h.prop} />
        </g>
      ))}
    </Paper>
  );
};

/* ---------- page 5: street A composed, with the finish ---------- */
const Finished: React.FC<{ children: React.ReactNode; html?: React.ReactNode; t: number }> = ({ children, html, t }) => (
  <AbsoluteFill style={{ background: "#1a0c06" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <SetDefs />
      <FinishDefs seed={7} />
      <g filter="url(#cel)">{children}</g>
      <FinishTop t={t} w={1080} h={1920} />
    </svg>
    {html}
  </AbsoluteFill>
);
const PageStreetA: React.FC = () => (
  <Finished t={2} html={<CaptionSample words={[["یک", false], ["سکه‌ی", true], ["برنجی", true]]} top={1700} />}>
    <StreetA t={2.2} />
    <g transform={place(BeggarX, 1700, 0.42, B_SEAT + 60)}><Beggar ex={EX.smile} armL={[-20, 70, "open"]} bowl={<g transform="translate(500 1720)"><Bowl brass={<BrassCoin r={20} tilt={0.45} />} /></g>} /></g>
    <g transform={place(330, 1900, 0.52, R_FOOT)}><RichMan ex={EX.smug} armR={[60, 50, "pinch"]} tilt={-4} propR={<BrassCoin r={22} />} /></g>
  </Finished>
);
/* ---------- page 6: street B, the rich man waits in the shade; the dealer passes ---------- */
const PageStreetB: React.FC = () => (
  <Finished t={3} html={<CaptionSample words={[["کمی", false], ["دورتر", false], ["منتظر", true], ["ماند", false]]} top={1700} />}>
    <StreetB t={3.1} />
    <g transform={place(700, 1660, 0.56, R_FOOT)}><RichMan ex={EX.smug} armL={[-30, 70, "fist"]} armR={[30, -70, "fist"]} tilt={-5} lean={-1} /></g>
    <g transform={place(250, 1800, 0.5, D_FOOT)}><Dealer ex={EX.shock} armR={[100, 60, "point"]} walk={0.25} glint={1} /></g>
  </Finished>
);
/* ---------- page 7: props ---------- */
const PageProps: React.FC = () => (
  <Paper html={<>
    <Title t="وسایل صحنه" sub="هر اسمِ متن یک تصویر دارد" />
    <Label x={300} y={560} t="سکه‌ی برنجی زرد" sub="کدر، سائیده، زنگار سبز، نقش شیر و خورشید" size={34} />
    <Label x={800} y={560} t="سکه‌ی طلا" sub="براق، با برق" size={34} />
    <Label x={300} y={1100} t="کاسه‌ی گدا" sub="چوبی، چند پول سیاه" size={34} />
    <Label x={800} y={1100} t="کیسه‌ی طلای خالص" size={34} />
    <Label x={300} y={1600} t="ذره‌بین عتیقه‌فروش" size={34} />
    <Label x={800} y={1600} t="حصیر زیر کاسه (نمای نزدیک)" size={34} />
  </>}>
    <g transform="translate(300 380)"><BrassCoin r={130} shine={1} /></g>
    <g transform="translate(800 380)"><GoldCoin r={110} spark /></g>
    <g transform="translate(300 1000) scale(1.6)"><Bowl brass={<BrassCoin r={20} tilt={0.45} />} /></g>
    <g transform="translate(800 1060) scale(1.15)"><GoldSack /></g>
    <g transform="translate(300 1560) rotate(-20) scale(1.5)"><Loupe /></g>
    <clipPath id="matclip"><rect x={600} y={1260} width={400} height={300} rx={20} /></clipPath>
    <g clipPath="url(#matclip)"><g transform="translate(600 1260) scale(0.4)"><MatClose t={0} /></g><g transform="translate(800 1500) scale(0.9)"><Bowl brass={<BrassCoin r={20} tilt={0.45} />} /></g></g>
  </Paper>
);

export const SHEET_PAGES = 7;
export const V71Sheet: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <PageCast />;
  if (f === 1) return <HeadsPage title="ثروتمند · چهره‌ها و دست‌ها" sub="غبغب و لپ‌ها با فک پایین می‌آیند · دست راست انگشتر طلا" who="rich"
    heads={[{ ex: EX.neutral, n: "عادی" }, { ex: EX.blink, n: "پلک" }, { ex: EX.smug, n: "پوزخند", tilt: -5 }, { ex: EX.anger, n: "خشم" }, { ex: EX.shock, n: "بهت" }, { ex: EX.grief, n: "حسرت" }]}
    hands={[{ k: "open", lit: true, n: "باز (روشن)", ring: true }, { k: "fist", lit: false, n: "مشت (سایه)" }, { k: "pinch", lit: true, n: "سکه بین انگشت", prop: <BrassCoin r={24} />, ring: true }, { k: "point", lit: false, n: "اشاره" }]} />;
  if (f === 2) return <HeadsPage title="گدا · چهره‌ها و دست‌ها" sub="ریش بلند روشن با لبه‌ی خاردار · لپ‌های گود" who="beggar"
    heads={[{ ex: EX.neutral, n: "عادی" }, { ex: EX.blink, n: "پلک" }, { ex: EX.smile, n: "لبخند تشکر" }, { ex: EX.shock, n: "تعجب" }, { ex: EX.joy, n: "شادی" }, { ex: EX.talk, n: "حرف (نیت تو…)" }]}
    hands={[{ k: "open", lit: true, n: "باز (روشن)" }, { k: "relax", lit: false, n: "آرام (سایه)" }, { k: "pinch", lit: true, n: "سکه بین انگشت", prop: <BrassCoin r={24} /> }, { k: "hold", lit: false, n: "گرفتن کیسه", prop: <rect x={-70} y={-12} width={140} height={24} rx={10} fill="#3e2414" /> }]} />;
  if (f === 3) return <HeadsPage title="عتیقه‌فروش · چهره‌ها و دست‌ها" sub="کله‌ی طاس براق · عینک گرد طلایی" who="dealer"
    heads={[{ ex: EX.neutral, n: "عادی" }, { ex: EX.blink, n: "پلک" }, { ex: { ...EX.neutral, open: 0.7, look: [0.3, 0.6], brow: 0.4 }, n: "دقت" }, { ex: EX.shock, n: "کشف!" }, { ex: { ...EX.anger, mouth: "shout", jaw: 0.8, pupil: 1, brow: -0.4, flare: 0 }, n: "فریاد ذوق" }, { ex: EX.joy, n: "شادی" }]}
    hands={[{ k: "pinch", lit: true, n: "سکه", prop: <BrassCoin r={24} /> }, { k: "hold", lit: false, n: "ذره‌بین", prop: <g transform="rotate(90) scale(0.5)"><Loupe /></g>, rot: -90 }, { k: "open", lit: true, n: "باز" }, { k: "point", lit: false, n: "اشاره" }]} />;
  if (f === 4) return <PageStreetA />;
  if (f === 5) return <PageStreetB />;
  return <PageProps />;
};
