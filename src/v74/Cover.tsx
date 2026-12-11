import React from "react";
import { AbsoluteFill, Img } from "remotion";
import ASSETS from "./assets.json";
import { FA_T, FA_UI, img } from "./base";

// v74 thumbnail (rendered on GitHub as a 2-frame clip; the frame is cut to cover.jpg): the griffin armlet in the dark
// under one hard light + «اصل یا بدل؟» (gold / white / red, thick dark outline), small «گنج جیحون».
// Uses the user's 08-cover.png (Flow) when it is there, else the real British Museum armlet photo.
export const V74COVER_FPS = 30;
export const V74COVER_FRAMES = 2;
const COVER = (ASSETS as unknown as Record<string, { file: string } | null>)["08-cover"];
const has = !!COVER;

const stroke = (c: string, w: number) => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as const });

export const V74COVER: React.FC = () => (
  <AbsoluteFill style={{ background: "#050302", overflow: "hidden" }}>
    {has ? (
      <Img src={img(COVER!.file)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%", filter: "contrast(1.08) saturate(1.05)" }} />
    ) : (
      <div style={{ position: "absolute", left: -40, top: -40, width: 1160, height: 1160 }}>
        <Img src={img("real/armlet.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.12) saturate(1.1) brightness(1.05) sepia(.1)" }} />
        {/* kill the museum's blue: darkness everywhere but the gold */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 52% 56% at 50% 42%, rgba(0,0,0,0) 35%, rgba(3,2,1,.82) 70%, #030201 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(10,20,70,.55)", mixBlendMode: "color" }} />
      </div>
    )}
    {/* the Flow cover has its armlet right of centre and dark space on the left; the museum photo is placed left */}
    <div style={{ position: "absolute", inset: 0, background: has ? "linear-gradient(270deg, rgba(3,2,1,0) 45%, rgba(3,2,1,.8) 64%, #030201 100%)" : "linear-gradient(90deg, rgba(3,2,1,0) 40%, rgba(3,2,1,.85) 62%, #030201 100%)" }} />
    {/* a red "fake?" stamp next to the armlet */}
    <div dir="rtl" style={{ position: "absolute", left: has ? 1240 : 600, top: has ? 330 : 120, transform: "rotate(-14deg)", border: "8px solid rgba(220,40,32,.92)", borderRadius: 16, padding: "0 30px 12px", fontFamily: FA_T, fontWeight: 900, fontSize: 96, color: "rgba(230,50,40,.95)", background: "rgba(10,4,2,.35)" }}>جعلی؟</div>
    <div dir="rtl" style={{ position: "absolute", ...(has ? { left: 60 } : { right: 70 }), top: 150, width: 820, textAlign: "center" }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 250, lineHeight: 1.08, color: "#FFD27A", textShadow: "0 10px 40px rgba(0,0,0,.9)", ...stroke("#120a04", 14) }}>اصل</div>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 130, lineHeight: 1.0, color: "#FFFFFF", ...stroke("#120a04", 10), marginTop: -10 }}>یا</div>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 250, lineHeight: 1.12, color: "#FF3B2F", textShadow: "0 10px 40px rgba(0,0,0,.9)", ...stroke("#120a04", 14) }}>بدل؟</div>
      <div style={{ marginTop: 18, display: "inline-block", fontFamily: FA_UI, fontWeight: 900, fontSize: 54, color: "#1A0F06", background: "linear-gradient(180deg,#FFE2A6,#F2B860 60%,#C98A3F)", padding: "4px 40px 14px", borderRadius: 999 }}>گنج جیحون</div>
    </div>
  </AbsoluteFill>
);
