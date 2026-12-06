// v17 places (lon/lat → world px). rank 1 = always, 2 = when zoomed, 3 = battle sites (shown per scene).
import { P } from "../warmap/geo";
import type { City, RegionLabel } from "../warmap/draw";

const C = (n: string, lon: number, lat: number, rank: 1 | 2 | 3, cap = false, dx = 0, dy = 0): City => {
  const [x, y] = P(lon, lat);
  return { n, x, y, rank, cap, dx, dy };
};

export const CITIES: City[] = [
  C("Paris", 2.35, 48.86, 1, true), C("London", -0.13, 51.5, 1, true), C("Vienna", 16.37, 48.21, 1, true),
  C("Berlin", 13.4, 52.52, 1, true), C("Moscow", 37.62, 55.75, 1), C("St Petersburg", 30.3, 59.94, 1, true),
  C("Madrid", -3.7, 40.42, 1, true), C("Lisbon", -9.14, 38.72, 1, true), C("Rome", 12.5, 41.9, 1),
  C("Constantinople", 28.97, 41.01, 1, true, -150, 18),
  C("Warsaw", 21.01, 52.23, 2), C("Naples", 14.27, 40.85, 2), C("Amsterdam", 4.9, 52.37, 2), C("Brussels", 4.35, 50.85, 2),
  C("Stockholm", 18.07, 59.33, 2, true), C("Copenhagen", 12.57, 55.68, 2, true), C("Milan", 9.19, 45.46, 2), C("Munich", 11.58, 48.14, 2),
  C("Dresden", 13.74, 51.05, 2), C("Leipzig", 12.37, 51.34, 2), C("Prague", 14.42, 50.09, 2), C("Venice", 12.33, 45.44, 2),
  C("Hamburg", 9.99, 53.55, 2), C("Königsberg", 20.51, 54.71, 2), C("Vilna", 25.28, 54.69, 2), C("Smolensk", 32.05, 54.78, 2),
  C("Kovno", 23.9, 54.9, 2), C("Minsk", 27.56, 53.9, 2), C("Riga", 24.11, 56.95, 2), C("Cádiz", -6.29, 36.53, 2),
  C("Seville", -5.98, 37.39, 2), C("Barcelona", 2.17, 41.39, 2), C("Saragossa", -0.88, 41.65, 2), C("Lyon", 4.84, 45.76, 2),
  C("Marseille", 5.37, 43.3, 2), C("Genoa", 8.93, 44.41, 2), C("Turin", 7.69, 45.07, 2), C("Florence", 11.26, 43.77, 2),
  C("Pest", 19.04, 47.5, 2), C("Lemberg", 24.03, 49.84, 2), C("Kiev", 30.52, 50.45, 2),
  // battle sites and other scene places
  C("Boulogne", 1.61, 50.73, 3), C("Ulm", 9.99, 48.4, 3), C("Austerlitz", 16.86, 49.15, 3), C("Jena", 11.59, 50.93, 3),
  C("Auerstedt", 11.58, 51.1, 3), C("Eylau", 20.64, 54.39, 3), C("Friedland", 21.01, 54.44, 3), C("Bailén", -3.78, 38.09, 3),
  C("Aspern", 16.5, 48.22, 3), C("Wagram", 16.57, 48.3, 3), C("Talavera", -4.83, 39.96, 3), C("Corunna", -8.41, 43.36, 3),
  C("Salamanca", -5.66, 40.97, 3), C("Vitoria", -2.67, 42.85, 3), C("Borodino", 35.82, 55.52, 3), C("Studzianka", 28.36, 54.33, 3),
  C("Lützen", 12.14, 51.26, 3), C("Bautzen", 14.42, 51.18, 3), C("Waterloo", 4.4, 50.68, 3), C("Ligny", 4.58, 50.52, 3),
  C("Portoferraio", 10.33, 42.81, 3), C("Golfe-Juan", 7.08, 43.57, 3), C("Torres Vedras", -9.27, 39.09, 3),
];

const R = (t: string, lon: number, lat: number, s: number, r = 0): RegionLabel => {
  const [x, y] = P(lon, lat);
  return { t, x, y, s, r };
};

export const LABELS_1812: RegionLabel[] = [
  R("FRENCH EMPIRE", 2.0, 46.6, 34, -4), R("RUSSIAN EMPIRE", 34, 57.8, 40, -6), R("AUSTRIAN\nEMPIRE", 19.5, 47.6, 26, 2),
  R("PRUSSIA", 15.5, 53.2, 22, -6), R("UNITED\nKINGDOM", -2.0, 53.2, 22), R("SPAIN", -4.2, 39.3, 28, -3), R("SWEDEN", 15.5, 62.0, 24, -60),
  R("OTTOMAN EMPIRE", 26.5, 42.6, 26, -4), R("DUCHY OF\nWARSAW", 19.6, 51.8, 16, -4), R("CONFEDERATION\nOF THE RHINE", 10.0, 50.0, 15, -4),
  R("KINGDOM\nOF ITALY", 11.6, 45.4, 14), R("NAPLES", 16.0, 40.6, 15, -40),
];
