export const STRUCTURE_MODES = ["pohon", "kota", "orbit"] as const;

export type StructureMode = (typeof STRUCTURE_MODES)[number];

/** Pilihan mode disimpan per browser, lalu dibaca server saat halaman dibuka. */
export const STRUCTURE_COOKIE = "mode-struktur";

export const toStructureMode = (value?: string): StructureMode =>
  STRUCTURE_MODES.find((mode) => mode === value) ?? "pohon";
