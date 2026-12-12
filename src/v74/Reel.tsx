import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { FA_T, FA_UI, GOLD, INK, LINES, PILL, cl, goldText, ramp, IO, SOFT } from "./base";

// v74 reel 1 for Instagram (1080×1920): the finished 16:9 film (public/v74/reel1-src.mp4, 0:00–0:59.6 of final.mp4)
// boxed in the middle, the same film blurred and dark behind it, a hook title above, word captions below (reels are
// watched muted), and «ادامه‌ی پرونده: یوتیوب اگرلوژی» over the title card at the end. Safe zones: Instagram covers
// ≈ 220 px at the top and ≈ 380 px at the bottom, the action icons ≈ 140 px on the right in the lower half.
export const V74REEL_FPS = 30;
const LEN = 59.6;
export const V74REEL_FRAMES = Math.round(LEN * 30);
const W = 1080, VH = Math.round((W * 9) / 16), VT = 640; // the film: 1080×608 at y 640
const VOICE_END = LINES[18].e;

/* captions: split at the narration's own pauses (، . … : ؟), then into balanced pieces of ≤ 4 words;
   the spoken word turns gold. (QC 2026-12-12: fixed 3-word cuts gave «چهار تا از», «نفر نصف‌شب دور».) */
type Wd = { w: string; s: number; e: number };
const CHUNKS: { s: number; e: number; words: Wd[] }[] = [];
for (const l of LINES.slice(0, 19)) {
  const phrases: Wd[][] = [[]];
  for (const w of l.words) { phrases[phrases.length - 1].push(w); if (/[،.…:؟!]$/.test(w.w)) phrases.push([]); }
  // greedy by length (≈ 24 letters a chunk); never end on a word that leads into the next one, never split a number
  // («یه دسته راهزن دور», «چهار / تا از», «دو هزار / و چهارصد» — QC 2026-12-12)
  const bare = (w: string) => w.replace(/[،.…:؟!]/g, "");
  const LEAD = new Set(["دور", "از", "که", "به", "تا", "یه", "سر", "تو", "و", "با", "در", "این", "اون", "هر", "چند", "پشت", "همین", "دسته"]);
  const NUM = /^([۰-۹0-9]+|یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|صد|هزار|دویست|سیصد|چهارصد|پونصد)$/;
  const glued = (a: string, b: string) => (NUM.test(bare(a)) && (b === "تا" || b === "و" || NUM.test(bare(b)))) || (bare(a) === "و" && NUM.test(bare(b)));
  // optimal split of each phrase: chunks of ≈ 12–26 letters, never after a lead word, never inside a number
  for (const p of phrases.filter((x) => x.length)) {
    const m = p.length, len = (i: number, j: number) => p.slice(i, j).reduce((q, x) => q + x.w.length + 1, -1);
    const cost = (i: number, j: number) => {
      const L = len(i, j);
      let c = 12 + (L < 12 ? (12 - L) * 25 : 0) + (L > 26 ? (L - 26) * 40 : 0);
      if (j < m && LEAD.has(bare(p[j - 1].w))) c += 300;
      if (j < m && glued(p[j - 1].w, p[j].w)) c += 400;
      return c;
    };
    const best = [0], from = [0];
    for (let j = 1; j <= m; j++) { best[j] = Infinity; for (let i = 0; i < j; i++) { const c = best[i] + cost(i, j); if (c < best[j]) { best[j] = c; from[j] = i; } } }
    const out: Wd[][] = [];
    for (let j = m; j > 0; j = from[j]) out.unshift(p.slice(from[j], j));
    for (const ws of out) CHUNKS.push({ s: ws[0].s, e: ws[ws.length - 1].e, words: ws });
  }
}
CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; c.e = n ? Math.min(n.s, c.e + 0.6) : c.e + 0.6; });

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((x) => t >= x.s - 0.05 && t < x.e);
  if (!c) return null;
  const k = ramp(t, c.s - 0.05, c.s + 0.12);
  // one line always: long chunks (> 20 letters) get a smaller size instead of wrapping one word onto a 2nd line
  const L = c.words.reduce((q, x) => q + x.w.length + 1, -1);
  const fs = L > 20 ? Math.max(56, Math.round(74 * 20 / L)) : 74;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 60, right: 140, top: VT + VH + 90, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.35, whiteSpace: "nowrap", opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
      {/* a REAL space between the word spans: without it Chrome joins the last letter of one word to the next word
          («یہ دستہ», «طلاي» — QC 2026-12-12) */}
      {c.words.map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 && " "}
          <span style={{
            fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.35, whiteSpace: "nowrap",
            color: t >= w.s ? GOLD : INK, textShadow: "0 0 14px rgba(0,0,0,.95), 0 5px 18px rgba(0,0,0,.9), 3px 3px 0 #120a04, -3px -3px 0 #120a04",
          }}>{w.w}</span>
        </React.Fragment>
      ))}
    </div>
  );
};

export const V74REEL: React.FC<{ silent?: boolean }> = ({ silent = false }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const src = staticFile("v74/reel1-src.mp4");
  const kt = ramp(t, 0.2, 1.0, SOFT);
  const end = ramp(t, VOICE_END + 0.4, VOICE_END + 1.2, SOFT);
  return (
    <AbsoluteFill style={{ background: "#050302" }}>
      {/* the same film, blurred and dark, filling the 9:16 */}
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <OffthreadVideo src={src} muted style={{ position: "absolute", height: 1920, width: 3413, left: (W - 3413) / 2, top: 0, objectFit: "cover", filter: "blur(38px) brightness(.38) saturate(.85)", transform: "scale(1.08)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,3,2,.55) 0%, rgba(5,3,2,.15) 35%, rgba(5,3,2,.15) 65%, rgba(5,3,2,.7) 100%)" }} />
      </AbsoluteFill>
      {/* hook title above the film */}
      <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: 250, textAlign: "center", opacity: kt, transform: `translateY(${(1 - kt) * 12}px)` }}>
        <div style={{ display: "inline-block", ...PILL, fontFamily: FA_UI, fontWeight: 900, fontSize: 34, padding: "2px 28px 8px", borderRadius: 999 }}>عجیب‌ترین گنج‌های تاریخ · قسمت ۱</div>
        {/* two lines in one block (padded goldText: never two sibling gold blocks) — one line was wider than the frame */}
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "inline-block", fontFamily: FA_T, fontWeight: 900, fontSize: 88, lineHeight: 1.22, whiteSpace: "nowrap", ...goldText }}>سرنوشت عجیب<br />گنج جیحون</div>
        </div>
      </div>
      {/* the film */}
      <div style={{ position: "absolute", left: 0, top: VT, width: W, height: VH, overflow: "hidden", boxShadow: "0 0 0 2px rgba(242,184,96,.6), 0 30px 70px rgba(0,0,0,.75)" }}>
        <OffthreadVideo src={src} muted style={{ width: W, height: VH }} />
      </div>
      <Captions t={t} />
      {/* end: send them to the full episode */}
      {end > 0 && (
        <div dir="rtl" style={{ position: "absolute", left: 80, right: 80, top: VT + VH + 110, textAlign: "center", opacity: end, transform: `translateY(${(1 - end) * 14}px)` }}>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 66, lineHeight: 1.4, color: INK, textShadow: "0 4px 18px rgba(0,0,0,.9)" }}>ادامه‌ی پرونده:</div>
          <div style={{ display: "inline-block", marginTop: 10, fontFamily: FA_T, fontWeight: 900, fontSize: 72, lineHeight: 1.3, padding: "4px 44px 14px", borderRadius: 26, background: "linear-gradient(180deg,#E8584A,#C0302A 60%,#8A1A16)", color: "#FFF4EA", boxShadow: "0 12px 30px rgba(0,0,0,.6)" }}>یوتیوب اگرلوژی</div>
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: cl((t - (LEN - 0.5)) / 0.5) * IO(1) }} />
      {!silent && <Audio src={staticFile("v74/reel1-mix-norm.wav")} />}
    </AbsoluteFill>
  );
};
