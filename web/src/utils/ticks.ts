/** Angka bulat untuk garis bantu grafik, dari nol sampai melewati nilai tertinggi. */
export function ticksFor(max: number): number[] {
  const rough = Math.max(1, max / 3);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].find((size) => size * power >= rough)! * power;
  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}
