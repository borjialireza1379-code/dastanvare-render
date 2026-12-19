// Three look previews of the key frame (≈ 24 s: «… بیشتر از دو برابر پردیس دانشگاه فردوسی مشهده!»)
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F, Header, Rich, useBrandFonts } from "./brand";
import { CityMap, City, View, campusBox, campusPath, kFor, toScreen } from "./CityMap";
import mashhadData from "./mashhad.json";

const MHD = mashhadData as unknown as City;
const K_SCAU = kFor("scau", 550);
// side by side on Mashhad's map at true scale: Ferdowsi where it is, SCAU dropped just east of it
const UNIT: View = { cx: 0, cy: 0, s: 1, ox: 0, oy: 0 };
const FB = campusBox(UNIT, "ferdowsi", 0, 0);
const S0 = campusBox(UNIT, "scau", 0, 0, K_SCAU);
const SCAU_AT: [number, number] = [FB.r + 320 - S0.l, (FB.t + FB.b) / 2 - (S0.t + S0.b) / 2 + 120]; // city metres (east, south)
const U = { l: FB.l, r: SCAU_AT[0] + S0.r, t: Math.min(FB.t, SCAU_AT[1] + S0.t), b: Math.max(FB.b, SCAU_AT[1] + S0.b) };
const VIEW: View = { cx: (U.l + U.r) / 2, cy: (U.t + U.b) / 2, s: Math.min(0.16, 930 / (U.r - U.l)), ox: 535, oy: 990 };
const BOX = campusBox(VIEW, "scau", SCAU_AT[0], SCAU_AT[1], K_SCAU);
const FBOX = campusBox(VIEW, "ferdowsi", 0, 0);
const CAPTION = "کل زمین‌های این دانشگاه {بیشتر از دو برابر} پردیس دانشگاه فردوسی مشهده!";

const fer = campusPath("ferdowsi", 0, 0);
const scau = campusPath("scau", SCAU_AT[0], SCAU_AT[1], K_SCAU);

const Photo: React.FC<{ x: number; y: number; d: number; ring: string; filter?: string }> = ({ x, y, d, ring, filter }) => (
  <div style={{ position: "absolute", left: x, top: y, width: d, height: d, borderRadius: d / 2, overflow: "hidden", boxShadow: `0 0 0 7px ${ring}, 0 14px 40px rgba(0,0,0,.35)` }}>
    <Img src={staticFile("v76/img/scau-campus.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "68% 50%", filter }} />
  </div>
);

const Tag: React.FC<{ x: number; y: number; bg: string; fg: string; children: React.ReactNode; size?: number; anchor?: "right" | "left" }> = ({ x, y, bg, fg, children, size = 30, anchor = "right" }) => (
  <div style={{ position: "absolute", top: y, ...(anchor === "right" ? { right: 1080 - x } : { left: x }), direction: "rtl", background: bg, color: fg, fontFamily: F.text, fontWeight: 800, fontSize: size, padding: "8px 20px 10px", borderRadius: 16, whiteSpace: "nowrap", boxShadow: "0 8px 22px rgba(0,0,0,.18)" }}>{children}</div>
);

const ScaleBar: React.FC<{ x: number; y: number; color: string; s: number }> = ({ x, y, color, s }) => (
  <div style={{ position: "absolute", left: x, top: y, direction: "rtl", fontFamily: F.text, fontWeight: 700, fontSize: 22, color }}>
    <div style={{ width: 1000 * s, height: 10, borderLeft: `3px solid ${color}`, borderRight: `3px solid ${color}`, borderBottom: `3px solid ${color}` }} />
    <div style={{ marginTop: 4, textAlign: "center", width: 1000 * s }}>۱ کیلومتر</div>
  </div>
);

const Credit: React.FC<{ color: string; text: string }> = ({ color, text }) => (
  <div style={{ position: "absolute", left: 60, top: 1690, fontFamily: F.text, fontWeight: 500, fontSize: 16, color, direction: "ltr", opacity: 0.8 }}>{text}</div>
);


/** Ferdowsi's name written on its own footprint */
const FerLabel: React.FC<{ color?: string }> = ({ color = C.cream }) => (
  <div style={{ position: "absolute", left: (FBOX.l + FBOX.r) / 2 - 150, top: FBOX.b + 16, width: 300, direction: "rtl", textAlign: "center", fontFamily: F.text, fontWeight: 900, fontSize: 28, lineHeight: 1.3, color, textShadow: color === C.navy ? "0 0 12px #F7F5EF, 0 0 4px #F7F5EF" : "0 2px 10px rgba(0,0,0,.55)" }}>
    پردیس دانشگاه<br />فردوسی مشهد
  </div>
);
/** SCAU name chip under its footprint */
const ScauTag: React.FC<{ bg: string; fg: string }> = ({ bg, fg }) => (
  <Tag x={BOX.r} y={BOX.b + 22} bg={bg} fg={fg} size={30}>دانشگاه کشاورزی جنوب چین</Tag>
);
/** «بیش از ۲ برابر» seal on the footprint's top-right corner */
const Badge: React.FC<{ bg: string; fg: string }> = ({ bg, fg }) => (
  <div style={{ position: "absolute", left: BOX.r - 150, top: BOX.t - 20, width: 184, height: 184, borderRadius: 92, background: bg, color: fg, direction: "rtl", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.text, boxShadow: "0 12px 30px rgba(0,0,0,.3)", transform: "rotate(-8deg)" }}>
    <div style={{ fontWeight: 800, fontSize: 25, lineHeight: 1 }}>بیش از</div>
    <div style={{ fontWeight: 900, fontSize: 70, lineHeight: 1, margin: "10px 0 4px" }}>2</div>
    <div style={{ fontWeight: 800, fontSize: 28, lineHeight: 1 }}>برابر</div>
  </div>
);

/** A · کاغذی: cream paper map, navy campus, red dropped footprint, navy blob for the caption */
export const PreviewA: React.FC = () => {
  useBrandFonts();
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <CityMap city={MHD} view={VIEW} look={{ bg: C.cream, green: "#E4E6DA", water: C.pale, minor: ["#E2DDD1", 1.3], mid: ["#D3CDBF", 2.4], casing: ["#D6CFBF", 9], major: ["#FFFFFF", 6] }}
        prints={[
          { d: fer, fill: "rgba(25,51,77,.88)", stroke: C.navy, width: 3 },
          { d: scau, fill: "none", pattern: "hatch-red", stroke: C.red, width: 6 },
        ]} />
      {/* paper fades top and bottom */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.cream} 0%, ${C.cream} 30%, rgba(247,245,239,0) 41%, rgba(247,245,239,0) 100%)` }} />
      {/* organic navy blob flowing off the bottom edge */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M-40 1330 C 140 1250, 330 1300, 520 1262 C 720 1222, 900 1180, 1120 1236 L 1120 1960 L -40 1960 Z" fill={C.navy} />
        <path d="M880 120 C 980 90, 1100 140, 1120 230 L 1120 -20 L 820 -20 Z" fill={C.pale} />
        <circle cx={-30} cy={560} r={120} fill={C.pale} />
      </svg>
      <Header />
      <div style={{ position: "absolute", right: 60, top: 372, direction: "rtl", textAlign: "right" }}>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 30, color: C.slate }}>دانشگاه اول · گوانگژو</div>
        <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 68, color: C.navy, lineHeight: 1.25, marginTop: 6 }}>دانشگاه کشاورزی<br />جنوب چین</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 4 }}>
          <span style={{ fontFamily: F.text, fontWeight: 900, fontSize: 108, color: C.red, lineHeight: 1 }}>550</span>
          <span style={{ fontFamily: F.text, fontWeight: 800, fontSize: 44, color: C.red }}>هکتار</span>
        </div>
      </div>
      <Photo x={70} y={392} d={250} ring={C.gold} filter="saturate(.85) contrast(1.05)" />
      <FerLabel color={C.navy} />
      <ScauTag bg={C.red} fg={C.cream} />
      <Badge bg={C.red} fg={C.cream} />
      <ScaleBar x={70} y={FBOX.b + 110} color={C.slate} s={VIEW.s} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1360, direction: "rtl", textAlign: "center", fontFamily: F.text, fontWeight: 800, fontSize: 52, lineHeight: 1.55, color: C.cream }}>
        <Rich text={CAPTION} accent={C.gold} />
      </div>
      <Credit color="rgba(247,245,239,.6)" text="Map data © OpenStreetMap contributors" />
    </AbsoluteFill>
  );
};

/** B · ماهواره‌ای: graded Sentinel-2 photo, gold glowing footprint, cream caption card */
export const PreviewB: React.FC = () => {
  useBrandFonts();
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <CityMap city={MHD} view={VIEW} look={{ sat: { filter: "saturate(.85) brightness(1.02) contrast(1.08)" } }}
        prints={[
          { d: fer, fill: "rgba(247,245,239,.16)", stroke: C.cream, width: 4, dash: "14 10" },
          { d: scau, fill: "rgba(197,166,117,.30)", stroke: C.gold, width: 6, glow: "glow-gold" },
        ]} />
      <AbsoluteFill style={{ background: "rgba(25,51,77,.2)", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(15,34,54,.96) 0%, rgba(15,34,54,.9) 24%, rgba(15,34,54,0) 40%, rgba(15,34,54,0) 62%, rgba(15,34,54,.75) 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      <Header dark top={110} />
      <div style={{ position: "absolute", right: 60, top: 372, direction: "rtl", textAlign: "right" }}>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 30, color: C.gold }}>دانشگاه اول · گوانگژو</div>
        <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 68, color: C.cream, lineHeight: 1.25, marginTop: 6 }}>دانشگاه کشاورزی<br />جنوب چین</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 4 }}>
          <span style={{ fontFamily: F.text, fontWeight: 900, fontSize: 108, color: C.gold, lineHeight: 1 }}>550</span>
          <span style={{ fontFamily: F.text, fontWeight: 800, fontSize: 44, color: C.gold }}>هکتار</span>
        </div>
      </div>
      <Photo x={70} y={392} d={250} ring={C.gold} />
      <FerLabel />
      <ScauTag bg={C.gold} fg={C.navy} />
      <Badge bg={C.gold} fg={C.navy} />
      <ScaleBar x={70} y={FBOX.b + 110} color={C.cream} s={VIEW.s} />
      <div style={{ position: "absolute", left: 60, width: 960, top: 1300, direction: "rtl", textAlign: "center", background: C.cream, borderRadius: 34, padding: "34px 40px 40px", boxShadow: "0 20px 60px rgba(0,0,0,.4)", fontFamily: F.text, fontWeight: 800, fontSize: 50, lineHeight: 1.55, color: C.navy }}>
        <Rich text={CAPTION} accent={C.red} />
      </div>
    </AbsoluteFill>
  );
};

/** C · سرمه‌ای شب: navy blueprint city, gold footprint, km grid, comparison bars */
export const PreviewC: React.FC = () => {
  useBrandFonts();
  const grid: React.ReactNode[] = [];
  for (let i = -8; i <= 8; i++) {
    const [gx] = toScreen(VIEW, VIEW.cx + i * 1000 - (VIEW.cx % 1000), 0), [, gy] = toScreen(VIEW, 0, VIEW.cy + i * 1000 - (VIEW.cy % 1000));
    grid.push(<line key={"v" + i} x1={gx} y1={0} x2={gx} y2={1920} stroke="rgba(197,166,117,.10)" strokeWidth={1.5} />);
    grid.push(<line key={"h" + i} x1={0} y1={gy} x2={1080} y2={gy} stroke="rgba(197,166,117,.10)" strokeWidth={1.5} />);
  }
  const ferHa = 243, scauHa = 550, BW = 560;
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <CityMap city={MHD} view={VIEW} look={{ bg: C.navy, green: "#1E3A57", water: "#2A4C6E", minor: ["#26445F", 1.3], mid: ["#33536F", 2.2], major: ["#5C7088", 3.6] }}
        prints={[
          { d: fer, fill: "rgba(247,245,239,.14)", stroke: C.cream, width: 3.5 },
          { d: scau, fill: "none", pattern: "hatch-gold", stroke: C.gold, width: 6, glow: "glow-gold" },
        ]}>
        {grid}
      </CityMap>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.navy} 0%, ${C.navy} 29%, rgba(25,51,77,0) 40%, rgba(25,51,77,0) 60%, rgba(25,51,77,.92) 70%, ${C.navy} 100%)` }} />
      <Header dark />
      <div style={{ position: "absolute", right: 60, top: 372, direction: "rtl", textAlign: "right" }}>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 30, color: C.gold }}>دانشگاه اول · گوانگژو</div>
        <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 68, color: C.cream, lineHeight: 1.25, marginTop: 6 }}>دانشگاه کشاورزی<br />جنوب چین</div>
      </div>
      {/* big number on the left */}
      <div style={{ position: "absolute", left: 70, top: 392, direction: "rtl", textAlign: "center", width: 300 }}>
        <div style={{ fontFamily: F.text, fontWeight: 900, fontSize: 132, color: C.gold, lineHeight: 1 }}>550</div>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 40, color: C.cream, marginTop: 6 }}>هکتار</div>
        <div style={{ fontFamily: F.text, fontWeight: 700, fontSize: 24, color: "rgba(247,245,239,.65)", marginTop: 8 }}>۵٬۵۰۰٬۰۰۰ متر مربع</div>
      </div>
      <FerLabel />
      <ScauTag bg={C.gold} fg={C.navy} />
      <Badge bg={C.gold} fg={C.navy} />
      <ScaleBar x={70} y={FBOX.b + 110} color={C.gold} s={VIEW.s} />
      {/* comparison bars */}
      <div style={{ position: "absolute", right: 60, top: 1290, width: 960, direction: "rtl", fontFamily: F.text }}>
        {[["کشاورزی جنوب چین", scauHa, C.gold, C.navy], ["فردوسی مشهد", ferHa, C.cream, C.navy]].map(([n, ha, bg], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <div style={{ width: 300, fontWeight: 800, fontSize: 30, color: C.cream, textAlign: "right" }}>{n as string}</div>
            <div style={{ width: (BW * (ha as number)) / scauHa, height: 34, borderRadius: 17, background: bg as string }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1440, direction: "rtl", textAlign: "center", fontFamily: F.text, fontWeight: 800, fontSize: 48, lineHeight: 1.55, color: C.cream }}>
        <Rich text={CAPTION} accent={C.gold} />
      </div>
      <Credit color="rgba(247,245,239,.55)" text="Map data © OpenStreetMap contributors" />
    </AbsoluteFill>
  );
};
