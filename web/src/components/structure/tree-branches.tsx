import { memo } from "react";
import { pointsPath } from "@/utils/coordination";
import type { Branch, PlacedNode } from "@/utils/org-tree";

export const LEAF = "M0 0C5-10 18-11 24-1C17 8 6 8 0 0Z";
const LEAF_COLORS = [
  "fill-primary",
  "fill-highlight",
  "fill-deep-light",
  "fill-highlight",
];

/** Tebal garis komando. */
const LINE = 4;

/** Daun yang mengelilingi kotak BOD, seperti tajuk pohon. */
function crownLeaves({ x, y, width, height }: PlacedNode) {
  const step = 34;
  const across = Math.floor(width / step);
  const down = Math.floor(height / step);
  const wave = (index: number) => 1.5 + ((index * 7) % 5) * 0.2;
  return [
    ...Array.from({ length: across + 1 }, (_, index) => ({
      x: x + (index * width) / across,
      y: y + 6,
      turn: -150 + (index / across) * 120,
      scale: wave(index),
    })),
    ...[-1, 1].flatMap((side) =>
      Array.from({ length: down }, (_, index) => ({
        x: side < 0 ? x + 6 : x + width - 6,
        y: y + ((index + 0.6) * height) / down,
        turn: side < 0 ? 200 - index * 14 : -20 + index * 14,
        scale: wave(index + 3),
      })),
    ),
  ];
}

export const TreeBranches = memo(function TreeBranches({
  branches,
  crown,
  path,
  levelDelay,
}: {
  branches: Branch[];
  /** Kartu paling atas. */
  crown: PlacedNode;
  /** Simpul dari orang terpilih sampai perusahaan. */
  path: ReadonlySet<string>;
  /** Jeda tumbuh per tingkat dalam detik. Null berarti tanpa animasi. */
  levelDelay: number | null;
}) {
  const isLit = ({ keys }: Branch) => keys.some((key) => path.has(key));
  // Garis yang menyala digambar terakhir, supaya tidak tertutup garis lain.
  const ordered = branches
    .map((branch, index) => ({ branch, index }))
    .sort((a, b) => Number(isLit(a.branch)) - Number(isLit(b.branch)));
  return (
    <svg
      aria-hidden="true"
      width={1}
      height={1}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute top-0 left-0 overflow-visible"
    >
      <g
        style={
          levelDelay === null
            ? undefined
            : { animation: "appear 0.5s ease-out both" }
        }
      >
        {crownLeaves(crown).map((leaf, index) => (
          <path
            key={index}
            d={LEAF}
            className={LEAF_COLORS[index % LEAF_COLORS.length]}
            transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.turn}) scale(${leaf.scale})`}
          />
        ))}
      </g>
      {ordered.map(({ branch, index }) => (
        <g key={branch.id}>
          <path
            d={pointsPath(branch.points)}
            className={isLit(branch) ? "stroke-content" : "stroke-primary"}
            strokeWidth={LINE}
            pathLength={1}
            strokeDasharray={1}
            style={
              levelDelay === null
                ? undefined
                : {
                    animation: `grow 0.4s ease-out ${branch.depth * levelDelay}s both`,
                  }
            }
          />
          {branch.leaf && (
            <g
              transform={`translate(${branch.leaf.x} ${branch.leaf.y}) scale(${branch.leaf.side * 1.3} 1.3)`}
            >
              <path
                d={LEAF}
                className={LEAF_COLORS[index % LEAF_COLORS.length]}
                transform="rotate(-28)"
              />
              <path
                d={LEAF}
                className={LEAF_COLORS[(index + 1) % LEAF_COLORS.length]}
                transform="rotate(-78) scale(0.7)"
              />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
});
