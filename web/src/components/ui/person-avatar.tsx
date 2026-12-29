import { Picture } from "./picture";

const PALETTE = [
  ["#ffd9a8", "#e8833a"],
  ["#d9e7ff", "#4f7fd6"],
  ["#ffdce3", "#d9607f"],
  ["#e9e1fa", "#8465c9"],
  ["#ddf3f5", "#2e929c"],
  ["#ffe9c2", "#d9962b"],
  ["#ddf3e2", "#3f9d68"],
];

/** Foto atau avatar pilihan karyawan. Kalau belum memilih, wajahnya digambar dari
 * namanya, jadi orang yang sama selalu mendapat gambar yang sama. */
export function PersonAvatar({
  name,
  picture,
  className = "size-11 rounded-[15px]",
}: {
  name: string;
  /** Pilihan karyawan: `avatar/nama` atau `photo/id`. */
  picture?: string | null;
  className?: string;
}) {
  if (picture) {
    const [kind, value] = picture.split("/");
    return (
      <Picture
        data-picture
        src={
          kind === "avatar"
            ? `/avatars/${value}.svg`
            : `/karyawan/foto/${value}`
        }
        alt=""
        className={`shrink-0 bg-tint object-cover ${className}`}
        fallback={<PersonAvatar name={name} className={className} />}
      />
    );
  }
  let seed = 0;
  for (const letter of name.trim().toLowerCase()) {
    seed = (seed * 31 + letter.charCodeAt(0)) % 1000003;
  }
  const part = (size: number, count: number) => Math.floor(seed / size) % count;
  const [background, body] = PALETTE[seed % PALETTE.length];
  return (
    <svg
      data-picture
      viewBox="0 0 48 48"
      aria-hidden="true"
      style={{ background }}
      className={`shrink-0 ${className}`}
    >
      <g
        transform={`translate(${24 + (part(35, 3) - 1) * 2} 30) rotate(${(part(7, 5) - 2) * 5})`}
      >
        <rect
          x={-17}
          y={-17}
          width={34}
          height={46}
          rx={[17, 13, 10][part(105, 3)]}
          fill={body}
        />
        <path
          d={`M-5.5-4v1.4M5.5-4v1.4M-4 3.5Q0 ${part(315, 2) === 0 ? 8 : 6.5} 4 3.5`}
          fill="none"
          stroke="#10241e"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
