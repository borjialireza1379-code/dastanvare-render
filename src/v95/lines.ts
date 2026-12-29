// v95 «عشقه» · the user's text, word for word, cut into caption phrases (*gold*). Times are per phrase:
// measured ones come from times.json ([start, end, word starts…] for each phrase, written by videos/95/align.mjs); until the take arrives they are estimated.
import times from "./times.json";
export const TEXT: string[][] = [
  ["میگن کلمه‌ی *«عشق»*", "از اسم *گیاهی* میاد", "که می‌پیچه دور *درخت*", "و *خشکش* می‌کنه!"],
  ["اسمش *«عَشَقه»‌ست،*", "یه جور *پیچک.*"],
  ["اول *ریشه‌شو*", "تو خاک *سفت* می‌کنه."],
  ["بعد *سر* در میاره", "و می‌پیچه دور *تنه.*"],
  ["یواش‌یواش میره *بالا*", "تا *کل درخت* مال اون میشه."],
  ["*آب و جونشو* می‌مکه،"],
  ["و درخت هنوز *سر پاست،*", "ولی *از تو* خشک شده."],
  ["*سهروردی،* فیلسوف ایرانی،", "بیشتر از *۸۰۰ سال* پیش نوشته", "*«عشق»* رو از همین گیاه گرفته‌ن."],
  ["گفته عشقم با *آدم* هم", "*همین کارو* می‌کنه."],
  ["*آشنا* نیست؟"],
  ["نه *خواب* داری،", "نه *غذا* از گلوت پایین میره،"],
  ["از بیرون *سالمی،*", "از تو *پوکیدی.*"],
  ["*ابن‌سینا* هم عشق رو", "گذاشته بود قاطی *مریضیا!*"],
  ["*مجنون* رو ببین؛", "کارش کشید به *بیابون،*", "و با *آهوها* رفیق شد."],
  ["*فرهادم* افتاد به جون *کوه.*"],
  ["ولی بعضی *زبان‌شناسا* میگن *نه!*"],
  ["شاید ریشه‌ش *اوستاییه،*", "یعنی *خواستن*", "و *دنبال یکی* گشتن."],
  ["دعوا هنوز *تموم نشده.*"],
  ["تو فکر می‌کنی", "حق با *کدومه؟*"],
  ["تو *کامنت* برام بنویس"],
];
export type Ph = { tx: string; l: number; s: number; e: number; w?: number[] };
export const LEAD = 0.25, CTA = 3.4;
export const PH: Ph[] = (() => {
  const out: Ph[] = []; let t = LEAD, i = 0;
  TEXT.forEach((q, l) => { q.forEach((tx) => { const m = (times as number[][])[i++], d = tx.replace(/[*«»\s،.؛!؟‌ً-ْ]/g, "").length / 11.5 + 0.34; out.push(m ? { tx, l, s: m[0], e: m[1], w: m.slice(2) } : { tx, l, s: t, e: t + d }); t += d; }); t += 0.34; });
  return out;
})();
export const TOTAL = PH[PH.length - 1].e + 0.35 + CTA;
