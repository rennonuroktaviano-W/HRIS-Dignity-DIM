/** Pilihan warna perusahaan. Warnanya ada di globals.css dan app_colors.dart. */
export const THEMES = {
  daun: "Daun",
  laut: "Laut",
  bata: "Bata",
  anggur: "Anggur",
  arang: "Arang",
} as const;

export type ThemeName = keyof typeof THEMES;

export const THEME_NAMES = Object.keys(THEMES) as ThemeName[];
