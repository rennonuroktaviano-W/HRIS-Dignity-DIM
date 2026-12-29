export type Point = { latitude: number; longitude: number };

/** Koordinat seperti yang disalin dari Google Maps: -6.200000, 106.816666 */
export function parseCoordinates(value: unknown): Point | null {
  const match =
    typeof value === "string" &&
    value.match(
      /^\s*\(?\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*\)?\s*$/,
    );
  if (!match) return null;
  const [latitude, longitude] = [Number(match[1]), Number(match[2])];
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
    ? { latitude, longitude }
    : null;
}

/** Lebar satu piksel Google Maps di khatulistiwa pada zoom 0, dalam meter. */
const METERS_PER_PIXEL = 156543.03392;

/** Zoom terdekat yang masih memuat lingkaran, dan jari-jarinya di layar. */
export function fitCircle({ latitude }: Point, radius: number, maxPixels: number) {
  const width = METERS_PER_PIXEL * Math.cos((latitude * Math.PI) / 180);
  const zoom = Math.min(
    20,
    Math.max(3, Math.floor(Math.log2((width * maxPixels) / radius))),
  );
  return { zoom, pixels: (radius * 2 ** zoom) / width };
}
