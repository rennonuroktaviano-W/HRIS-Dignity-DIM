type Tile = { kind: number; color: string; other: string; turn: number };

const COLORS = [
  "fill-primary stroke-primary",
  "fill-deep-light stroke-deep-light",
  "fill-primary stroke-primary",
  "fill-deep-light stroke-deep-light",
  "fill-highlight stroke-highlight",
];

/** Angka acak tetap milik tiap ubin, sama dengan pola di aplikasi karyawan. */
function pickTile(seed: number, x: number, y: number, gaps: number, colors: string[]): Tile | null {
  let state = ((seed * 7919 + y * 104729 + x * 1299709) % 2147483647) + 1;
  const next = (max: number) => {
    state = (state * 16807) % 2147483647;
    return Math.floor(state / 7) % max;
  };
  next(2);
  if (next(100) < gaps * 100) return null;
  const color = colors[next(colors.length)];
  const turn = next(4) * 90;
  return { kind: next(5), color, turn, other: colors[next(colors.length)] };
}

/** Pola ubin datar yang memenuhi tempatnya dan ikut warna perusahaan. */
export function BrandPattern({
  seed,
  columns,
  rows,
  gaps = 0.1,
  isQuiet = false,
  className = "",
}: {
  /** Angka yang sama selalu menghasilkan susunan yang sama. */
  seed: number;
  columns: number;
  rows: number;
  /** Bagian ubin yang dikosongkan, dari 0 sampai 1. */
  gaps?: number;
  /** Tanpa ubin warna penanda, untuk latar di belakang isi lain. */
  isQuiet?: boolean;
  className?: string;
}) {
  const colors = isQuiet ? COLORS.slice(0, 4) : COLORS;
  return (
    <svg
      viewBox={`0 0 ${columns * 10} ${rows * 10}`}
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    >
      {Array.from({ length: columns * rows }, (_, index) => {
        const x = index % columns;
        const y = Math.floor(index / columns);
        const tile = pickTile(seed, x, y, gaps, colors);
        return (
          tile && (
            <g
              key={index}
              transform={`translate(${x * 10} ${y * 10}) rotate(${tile.turn} 5 5)`}
              className={tile.color}
            >
              <Shape {...tile} />
            </g>
          )
        );
      })}
    </svg>
  );
}

function Shape({ kind, other }: Tile) {
  switch (kind) {
    case 0:
      return <path stroke="none" d="M0 0H10A10 10 0 0 1 0 10Z" />;
    case 1:
      return <path stroke="none" d="M0 0H5A5 5 0 0 1 10 5V10H5A5 5 0 0 1 0 5Z" />;
    case 2:
      return <path stroke="none" d="M0 0H10V10Z" />;
    case 3:
      return (
        <path
          fill="none"
          strokeWidth={1.3}
          strokeLinecap="round"
          d="M.65 1.15H9.35M.65 3.65H9.35M.65 6.15H9.35M.65 8.65H9.35"
        />
      );
    default:
      return (
        <>
          <rect stroke="none" width={10} height={10} rx={2.8} />
          <path
            strokeWidth={1.6}
            strokeLinecap="round"
            d="M2.8 5H7.2"
            className={other}
          />
        </>
      );
  }
}
