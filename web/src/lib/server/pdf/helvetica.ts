/** Lebar huruf Helvetica dari spasi sampai ~, per seribu ukuran huruf. */
const REGULAR = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584,
  584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222,
  500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500,
  500, 334, 260, 334, 584,
];
const BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584,
  584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333,
  278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278,
  556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556,
  500, 389, 280, 389, 584,
];

/** Huruf di luar Latin-1 tidak ada di Helvetica bawaan PDF. */
export const toLatin = (text: string) =>
  text
    .normalize("NFC")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7e\xa0-\xff]/g, "?");

export function textWidth(text: string, size: number, isBold = false): number {
  const widths = isBold ? BOLD : REGULAR;
  let total = 0;
  // Huruf beraksen selebar huruf biasa, jadi 600 sudah cukup dekat.
  for (const char of toLatin(text)) {
    total += widths[char.charCodeAt(0) - 32] ?? 600;
  }
  return (total * size) / 1000;
}

/** Memotong teks yang tidak muat dan menandainya dengan titik-titik. */
export function fitText(
  text: string,
  width: number,
  size: number,
  isBold = false,
): string {
  if (textWidth(text, size, isBold) <= width) return text;
  let short = text;
  while (short && textWidth(`${short}...`, size, isBold) > width) {
    short = short.slice(0, -1);
  }
  return `${short.trimEnd()}...`;
}
