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
    {/* user, 2026-12-12: one word «دزدیدنش!» + a red arrow to the gold on the stone (no «جعلی؟», no «اصل یا بدل؟») */}
    <div dir="rtl" style={{ position: "absolute", left: 40, top: 200, width: 980, textAlign: "center" }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 230, lineHeight: 1.15, color: "#FFFFFF", textShadow: "0 0 18px rgba(0,0,0,.95), 0 12px 44px rgba(0,0,0,.9), 6px 6px 0 #120a04, -6px -6px 0 #120a04, 6px -6px 0 #120a04, -6px 6px 0 #120a04" }}>دزدیدنش!</div>
      <div style={{ marginTop: 26, display: "inline-block", fontFamily: FA_UI, fontWeight: 900, fontSize: 54, color: "#1A0F06", background: "linear-gradient(180deg,#FFE2A6,#F2B860 60%,#C98A3F)", padding: "4px 40px 14px", borderRadius: 999 }}>گنج جیحون</div>
    </div>
    {/* thick red arrow, curving from under the word down to the armlet (Flow cover: armlet ≈ x 1050–1530, y 600–920) */}
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <marker id="hd" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto" markerUnits="strokeWidth">
          <path d="M0,0 L4,2 L0,4 Z" fill="#FF2A1F" stroke="#120a04" strokeWidth={0.35} />
        </marker>
      </defs>
      <path d={has ? "M760,640 C860,820 960,830 1060,760" : "M760,640 C800,760 760,820 640,760"} fill="none" stroke="#120a04" strokeWidth={46} strokeLinecap="round" />
      <path d={has ? "M760,640 C860,820 960,830 1060,760" : "M760,640 C800,760 760,820 640,760"} fill="none" stroke="#FF2A1F" strokeWidth={30} strokeLinecap="round" markerEnd="url(#hd)" />
    </svg>
  </AbsoluteFill>
);
