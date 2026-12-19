// dr.hamid.china brand kit for Remotion (colours, fonts, header, caption). Source of truth: E:\hamid\brand\brand.css
import React from "react";
import { Img, continueRender, delayRender, staticFile } from "remotion";

export const C = {
  navy: "#19334D", red: "#B33A3A", cream: "#F7F5EF", gold: "#C5A675", slate: "#647789",
  pale: "#DFE4E8", cream2: "#ECE7DC", navy2: "#223F5C", ink: "#0F2236",
};
export const F = { display: "Fanavari, Pinar, sans-serif", text: "Pinar, sans-serif" };

let fontsOnce: Promise<unknown> | null = null;
export const useBrandFonts = () => {
  const [h] = React.useState(() => delayRender("v76 fonts"));
  React.useEffect(() => {
    fontsOnce ??= Promise.all(([
      ["Fanavari", "v76/fonts/Fanavari-Bold.ttf", { weight: "700" }],
      ["Pinar", "v76/fonts/Pinar-FD-Medium.woff2", { weight: "500" }],
      ["Pinar", "v76/fonts/Pinar-FD-Bold.woff2", { weight: "700" }],
      ["Pinar", "v76/fonts/Pinar-FD-ExtraBold.woff2", { weight: "800" }],
      ["Pinar", "v76/fonts/Pinar-FD-Black.woff2", { weight: "900" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) => new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff))));
    fontsOnce.then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

/** Brand header: logo + «پذیرش دانشجو در چین» on the right, handle on the left (as in the carousels). */
export const Header: React.FC<{ dark?: boolean; top?: number }> = ({ dark, top = 236 }) => {
  const fg = dark ? C.cream : C.navy, sub = dark ? "rgba(247,245,239,.72)" : C.slate;
  return (
    <div style={{ position: "absolute", left: 60, top, width: 960, height: 84, direction: "rtl", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 84, height: 84, borderRadius: 42, overflow: "hidden", boxShadow: `0 0 0 3px ${C.gold}, 0 6px 18px rgba(0,0,0,.25)` }}>
          <Img src={staticFile("v76/img/logo.jpg")} style={{ width: 84, height: 84, objectFit: "cover", transform: "scale(1.06)" }} />
        </div>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 31, color: fg }}>پذیرش دانشجو در چین</div>
      </div>
      <div style={{ fontFamily: F.text, fontWeight: 700, fontSize: 26, color: sub, direction: "ltr" }}>@dr.hamid.china</div>
    </div>
  );
};

/** A caption line; words wrapped in {…} get the accent colour. */
export const Rich: React.FC<{ text: string; accent: string; accentBg?: string; accentFg?: string }> = ({ text, accent, accentBg, accentFg }) => (
  <>
    {text.split(/(\{[^}]+\})/).map((p, i) =>
      p.startsWith("{") ? (
        accentBg
          ? <span key={i} style={{ background: accentBg, color: accentFg, padding: "0 .22em", borderRadius: 10, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{p.slice(1, -1)}</span>
          : <span key={i} style={{ color: accent }}>{p.slice(1, -1)}</span>
      ) : <React.Fragment key={i}>{p}</React.Fragment>,
    )}
  </>
);
