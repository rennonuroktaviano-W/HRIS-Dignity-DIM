"use client";

import { useEffect, useState } from "react";
import { fitCircle, parseCoordinates } from "@/utils/coordinates";

/** Jari-jari lingkaran paling besar, supaya muat di peta setinggi 320 piksel. */
const MAX_PIXELS = 125;
const TYPING_MS = 600;
const INDONESIA = { ll: "-2.5,118", z: "4" };

const mapUrl = (place: Record<string, string>) =>
  `https://www.google.com/maps?${new URLSearchParams({ ...place, hl: "id", output: "embed" })}`;

/**
 * Google Maps dengan lingkaran area absen. Petanya tidak bisa digeser, karena
 * lingkarannya digambar di atasnya dan harus tetap tepat di titik kantor.
 */
export function OfficeMap({
  coordinates,
  radius,
}: {
  coordinates: string;
  radius: number;
}) {
  const point = parseCoordinates(coordinates);
  const circle =
    point && radius > 0 ? fitCircle(point, radius, MAX_PIXELS) : null;
  const url = mapUrl(
    point
      ? {
          q: `${point.latitude},${point.longitude}`,
          z: String(circle?.zoom ?? 17),
        }
      : INDONESIA,
  );
  // Kosong sampai halaman aktif, supaya kabar selesai termuat tidak terlewat.
  const [shownUrl, setShownUrl] = useState("");
  const [loadedUrl, setLoadedUrl] = useState("");

  // Peta baru dimuat setelah selesai mengetik.
  useEffect(() => {
    const timer = setTimeout(() => setShownUrl(url), shownUrl ? TYPING_MS : 0);
    return () => clearTimeout(timer);
  }, [url, shownUrl]);

  return (
    <div className="relative h-80 overflow-hidden rounded-3xl bg-tint">
      {shownUrl && (
        <iframe
          // Bingkai baru setiap ganti peta, supaya tombol kembali tetap benar.
          key={shownUrl}
          title={point ? "Peta titik kantor" : "Peta Indonesia"}
          src={shownUrl}
          tabIndex={-1}
          onLoad={() => setLoadedUrl(shownUrl)}
          className="pointer-events-none size-full border-0"
        />
      )}
      {circle && loadedUrl === url && (
        <div
          style={{ width: circle.pixels * 2, height: circle.pixels * 2 }}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 animate-appear rounded-full border-3 border-primary bg-primary/20 transition-[width,height]"
        />
      )}
      <p
        role="status"
        className={`absolute w-max floating rounded-full px-4 py-2 text-sm font-semibold ${
          point ? "top-4 left-4" : "top-1/2 left-1/2 -translate-1/2"
        }`}
      >
        {circle
          ? `Bisa absen sampai ${radius} meter`
          : point
            ? "Isi jarak untuk melihat radiusnya"
            : "Isi koordinat untuk melihat radiusnya"}
      </p>
    </div>
  );
}
