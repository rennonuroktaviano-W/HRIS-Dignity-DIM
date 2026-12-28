"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";

type Point = { latitude: number; longitude: number };

/**
 * Peta dimuat setelah diminta, karena titik lokasi karyawan dikirim ke
 * OpenStreetMap atau Google saat peta dibuka.
 */
export function LocationMap({
  point,
  title,
}: {
  point: Point;
  title: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { latitude, longitude } = point;
  const box = [
    longitude - 0.004,
    latitude - 0.0025,
    longitude + 0.004,
    latitude + 0.0025,
  ].map((value) => value.toFixed(6));

  return (
    <div className="grid gap-3">
      {isOpen && (
        <iframe
          title={title}
          src={`https://www.openstreetmap.org/export/embed.html?${new URLSearchParams({ bbox: box.join(","), layer: "mapnik", marker: `${latitude},${longitude}` })}`}
          className="h-64 w-full rounded-[20px] border-0 bg-field"
        />
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={buttons.soft}
        >
          <Icon name="pin" size={20} />
          {isOpen ? "Tutup peta" : "Lihat peta"}
        </button>
        <a
          href={`https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: `${latitude},${longitude}` })}`}
          target="_blank"
          rel="noreferrer"
          className={buttons.soft}
        >
          Buka Google Maps
        </a>
      </div>
    </div>
  );
}
