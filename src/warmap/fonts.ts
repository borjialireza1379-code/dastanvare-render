import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

const FONTS = [
  ["Cinzel", "fonts/Cinzel.ttf", "400 900"],
  ["Cormorant Garamond", "fonts/CormorantGaramond.ttf", "300 700"],
  ["Cormorant Garamond Italic", "fonts/CormorantGaramond-Italic.ttf", "300 700"],
  ["EB Garamond", "fonts/EBGaramond.ttf", "400 800"],
  ["IM Fell English SC", "fonts/IMFellEnglishSC.ttf", "400"],
  ["IM Fell English Italic", "fonts/IMFellEnglish-Italic.ttf", "400"],
  ["Barlow Condensed", "fonts/BarlowCondensed-Medium.ttf", "500"],
  ["Barlow Condensed", "fonts/BarlowCondensed-SemiBold.ttf", "600"],
  ["Barlow Condensed", "fonts/BarlowCondensed-Bold.ttf", "700"],
  ["JetBrains Mono", "fonts/JetBrainsMono.ttf", "100 800"],
];

let ready = false;
const done: Promise<void> | null =
  typeof window === "undefined"
    ? null
    : Promise.all(FONTS.map(([f, u, w]) => new FontFace(f, `url('${staticFile(u)}')`, { weight: w }).load().then((ff) => { document.fonts.add(ff); })))
        .then(() => { ready = true; })
        .catch((e) => { console.error("warmap fonts", e); ready = true; });

// Canvas text needs the fonts before drawing: components re-draw once this flips to true.
export const useFonts = () => {
  const [ok, setOk] = useState(ready);
  const [h] = useState(() => (ready ? null : delayRender("warmap fonts")));
  useEffect(() => {
    if (ready || !done) return;
    done.then(() => { setOk(true); if (h !== null) continueRender(h); });
  }, [h]);
  return ok;
};
