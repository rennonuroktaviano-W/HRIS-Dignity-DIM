import "server-only";
import { number } from "./api";
import type { Point } from "./attendance";

export function readPoint(source: {
  latitude?: unknown;
  longitude?: unknown;
}): Point {
  return {
    latitude: number(source.latitude, "Lokasi tidak terbaca", -90, 90),
    longitude: number(source.longitude, "Lokasi tidak terbaca", -180, 180),
  };
}
