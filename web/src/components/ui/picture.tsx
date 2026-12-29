"use client";

import { useState, type ReactNode } from "react";

/** Gambar kecil dengan pengganti kalau filenya tidak ada di server. */
export function Picture({
  src,
  alt,
  className,
  fallback,
  ...rest
}: {
  src: string;
  alt: string;
  className: string;
  fallback: ReactNode;
  "data-picture"?: boolean;
}) {
  // Alamatnya ikut disimpan, supaya foto baru dicoba lagi.
  const [missing, setMissing] = useState("");
  if (missing === src) return fallback;
  return (
    // Butuh sesi HR, jadi tidak lewat pengolah gambar Next.js.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      // Gambar bisa gagal sebelum React siap mendengar onError.
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) setMissing(src);
      }}
      src={src}
      alt={alt}
      onError={() => setMissing(src)}
      className={className}
    />
  );
}
