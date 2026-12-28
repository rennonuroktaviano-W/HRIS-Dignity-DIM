import { memo } from "react";
import type { Branch, PlacedNode } from "@/utils/org-tree";

const LEAF = "M0 0C5-10 18-11 24-1C17 8 6 8 0 0Z";
const LEAF_COLORS = ["#c3cad8", "#5f7fc4", "#7e8aa3", "#8fa6d8"];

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
  height,
  path,
  levelDelay,
}: {
  branches: Branch[];
  /** Kartu paling atas. */
  crown: PlacedNode;
  height: number;
  /** Simpul dari orang terpilih sampai perusahaan. */
  path: ReadonlySet<string>;
  /** Jeda tumbuh per tingkat dalam detik. Null berarti tanpa animasi. */
  levelDelay: number | null;
}) {
  return (
    <svg
      aria-hidden="true"
      width={1}
      height={1}
      fill="none"
      strokeLinecap="round"
      className="pointer-events-none absolute top-0 left-0 overflow-visible"
    >
      <defs>
        <linearGradient
          id="batang"
          gradientUnits="userSpaceOnUse"
          x1={0}
          y1={0}
          x2={0}
          y2={Math.max(height, 500)}
        >
          <stop offset="0" stopColor="#e3e8f2" />
          <stop offset="0.4" stopColor="#9aa5ba" />
          <stop offset="0.65" stopColor="#5f7fc4" />
          <stop offset="1" stopColor="#7e8aa3" />
        </linearGradient>
      </defs>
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
            fill={LEAF_COLORS[index % LEAF_COLORS.length]}
            transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.turn}) scale(${leaf.scale})`}
          />
        ))}
      </g>
      {branches.map((branch, index) => {
        const isLit = branch.keys.some((key) => path.has(key));
        return (
          <g key={branch.id}>
            {/* Titik-titik menandai karyawan yang belum masuk divisi. */}
            <path
              d={branch.path}
              stroke={isLit ? "#ffffff" : "url(#batang)"}
              strokeWidth={branch.isLoose ? 5 : branch.width}
              pathLength={branch.isLoose ? undefined : 1}
              strokeDasharray={branch.isLoose ? "0.1 13" : 1}
              style={
                levelDelay === null
                  ? undefined
                  : {
                      animation: `${branch.isLoose ? "appear" : "grow"} 0.4s ease-out ${branch.depth * levelDelay}s both`,
                    }
              }
            />
            {branch.leaf && (
              <g
                transform={`translate(${branch.leaf.x} ${branch.leaf.y}) scale(${branch.leaf.side * 1.3} 1.3)`}
              >
                <path
                  d={LEAF}
                  fill={LEAF_COLORS[index % LEAF_COLORS.length]}
                  transform="rotate(-28)"
                />
                <path
                  d={LEAF}
                  fill={LEAF_COLORS[(index + 1) % LEAF_COLORS.length]}
                  transform="rotate(-78) scale(0.7)"
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
});
