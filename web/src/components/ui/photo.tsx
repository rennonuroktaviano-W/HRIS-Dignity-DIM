"use client";

import { useState } from "react";

/** Foto pribadi dari server. Diklik untuk melihat ukuran penuh. */
export function Photo({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [isMissing, setIsMissing] = useState(false);
  if (isMissing) {
    return (
      <div
        className={`grid place-items-center rounded-[20px] bg-field p-4 text-center text-sm text-muted ${className}`}
      >
        Foto tidak ditemukan di server.
      </div>
    );
  }
  return (
    <a href={src} target="_blank" rel="noreferrer" title="Buka foto penuh">
      {/* Foto butuh sesi HR, jadi tidak lewat pengolah gambar Next.js. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        onError={() => setIsMissing(true)}
        className={`rounded-[20px] bg-field ${className}`}
      />
    </a>
  );
}
