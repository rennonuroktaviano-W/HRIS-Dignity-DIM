import type { CSSProperties, ReactNode } from "react";

/**
 * Latar di belakang struktur. Yang bergerak hanya beberapa gambar kecil lewat
 * transform dan opacity, supaya tidak ada yang digambar ulang.
 */
export function Backdrop({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 animate-[appear_0.7s_ease-out_backwards] overflow-hidden @container-size ${className}`}
    >
      {children}
    </div>
  );
}

/** Awan yang melintas dari kiri ke kanan. Jeda negatif: sudah di tengah jalan. */
export function Clouds({
  items,
}: {
  items: { top: string; width: number; time: number; delay: number }[];
}) {
  return items.map(({ top, width, time, delay }) => (
    <svg
      key={top}
      viewBox="0 0 120 50"
      width={width}
      style={{
        top,
        left: -width,
        animation: `drift ${time}s linear ${delay}s infinite`,
      }}
      className="absolute fill-surface opacity-85"
    >
      <path d="M22 50a18 18 0 0 1-2-35.9A26 26 0 0 1 68 12a19 19 0 0 1 27 10.3A14 14 0 0 1 100 50Z" />
    </svg>
  ));
}

export function Sun({ style }: { style: CSSProperties }) {
  return (
    <div style={style} className="absolute size-40">
      <div className="absolute -inset-24 animate-[twinkle_5s_ease-in-out_infinite_alternate] rounded-full bg-[radial-gradient(closest-side,var(--highlight),transparent)] opacity-60" />
      <div className="absolute inset-8 rounded-full bg-highlight opacity-50" />
    </div>
  );
}
