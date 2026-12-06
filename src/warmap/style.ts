// v17 looks. One Look = map palette + faction colours + type + UI treatment. The user picks one for the channel.
export type Faction = "FR" | "FS" | "GB" | "AT" | "RU" | "PR" | "ES" | "PT" | "SE" | "DK" | "OT" | "NL" | "GE" | "N";
// Who holds each map unit: `f` = colour faction; `hatch` = stripes of another faction (forced ally / occupied).
export type UnitState = { f: Faction; hatch?: Faction };
export type Snapshot = Record<string, UnitState>;
export type LookId ="parchment" | "warroom" | "atlas" | "table";

export type Look = {
  id: LookId;
  name: string;
  dark: boolean;
  bg: string; // behind everything (table / void)
  sea: string;
  sea2: string; // coast ripple lines
  land: string; // neutral land
  ink: string; // borders, labels
  river: string;
  relief: number; // overlay strength 0..1
  fill: Record<Faction, string>;
  fillAlpha: number;
  band: number; // inner border band strength 0..1 (hand-coloured atlas look)
  glow: number; // faction edge glow (dark looks)
  paper: number; // paper texture strength
  grain: number;
  vignette: number;
  clouds: number;
  title: string; // font family for titles
  body: string;
  num: string; // numbers / counters
  ui: { panel: string; panelEdge: string; text: string; dim: string; accent: string };
};

const FACTION_LIGHT: Record<Faction, string> = {
  FR: "#2C4F94", FS: "#7E98C4", GB: "#A8393A", AT: "#D6A73E", RU: "#4F7D4E", PR: "#4B515B",
  ES: "#C97A3A", PT: "#B5566E", SE: "#7F6AA6", DK: "#9C8A6E", OT: "#C9B48E", NL: "#3E8A8C", GE: "#9A8A5C", N: "#D9CBAA",
};

export const LOOKS: Record<LookId, Look> = {
  parchment: {
    id: "parchment", name: "Imperial Parchment", dark: false,
    bg: "#1C140C", sea: "#9FB2AC", sea2: "#6E8580", land: "#E4D6B4", ink: "#3A2A1A", river: "#6F8D93",
    relief: 0.55, fill: FACTION_LIGHT, fillAlpha: 0.82, band: 0.0, glow: 0, paper: 0.55, grain: 0.06, vignette: 0.55, clouds: 0.10,
    title: "Cinzel", body: "Cormorant Garamond", num: "Cinzel",
    ui: { panel: "rgba(240,228,200,0.92)", panelEdge: "#6B5232", text: "#2B1E12", dim: "#6B5A44", accent: "#8C2F2B" },
  },
  warroom: {
    id: "warroom", name: "War Room", dark: true,
    bg: "#06090D", sea: "#0B131C", sea2: "#16263A", land: "#1D242D", ink: "#9FB3C8", river: "#2C4A66",
    relief: 0.7, fillAlpha: 0.78, band: 0, glow: 0.9, paper: 0, grain: 0.07, vignette: 0.7, clouds: 0.0,
    fill: { FR: "#3F7DFF", FS: "#2A4E8E", GB: "#E0453E", AT: "#E9B949", RU: "#3DAE76", PR: "#8D97A3", ES: "#EE8A35", PT: "#DB5F86", SE: "#9C7BE6", DK: "#8E8070", OT: "#3A3F47", NL: "#3FC1C0", GE: "#B9A66A", N: "#262D36" },
    title: "Barlow Condensed", body: "Barlow Condensed", num: "JetBrains Mono",
    ui: { panel: "rgba(8,14,22,0.78)", panelEdge: "rgba(120,170,230,0.35)", text: "#E6EEF7", dim: "#7F92A8", accent: "#5FA0FF" },
  },
  atlas: {
    id: "atlas", name: "Engraved Atlas", dark: false,
    bg: "#EFE6D2", sea: "#E9E3D2", sea2: "#8C9A9E", land: "#F4EEDF", ink: "#2A2520", river: "#5E7D88",
    relief: 0.75, fill: FACTION_LIGHT, fillAlpha: 0.32, band: 1, glow: 0, paper: 0.35, grain: 0.05, vignette: 0.25, clouds: 0,
    title: "IM Fell English SC", body: "EB Garamond", num: "EB Garamond",
    ui: { panel: "rgba(246,240,226,0.94)", panelEdge: "#2A2520", text: "#221D18", dim: "#6D6458", accent: "#9E2B25" },
  },
  table: {
    id: "table", name: "Candlelit Campaign Table", dark: true,
    bg: "#140C06", sea: "#6F7A6A", sea2: "#4A5246", land: "#D8C7A0", ink: "#2E2012", river: "#56685E",
    relief: 0.6, fillAlpha: 0.86, band: 0, glow: 0, paper: 0.7, grain: 0.07, vignette: 0.95, clouds: 0,
    fill: { FR: "#1F3E7A", FS: "#5F7BAE", GB: "#8E2626", AT: "#C89530", RU: "#3D6B3C", PR: "#3A3E45", ES: "#B4652B", PT: "#9C3F58", SE: "#6A5690", DK: "#8A7858", OT: "#BDA67A", NL: "#2F7273", GE: "#8C7A48", N: "#CDBB92" },
    title: "Cinzel", body: "Cormorant Garamond", num: "Cinzel",
    ui: { panel: "rgba(26,17,9,0.82)", panelEdge: "#B8913F", text: "#F1E2BE", dim: "#B49F78", accent: "#D9A845" },
  },
};

export const FACTION_NAME: Record<Faction, string> = {
  FR: "French Empire", FS: "French satellites & allies", GB: "Britain", AT: "Austria", RU: "Russia", PR: "Prussia",
  ES: "Spain", PT: "Portugal", SE: "Sweden", DK: "Denmark–Norway", OT: "Ottoman Empire", NL: "Netherlands", GE: "German states", N: "Neutral",
};
