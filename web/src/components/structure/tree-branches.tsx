import { memo } from "react";
import type { Branch } from "@/utils/org-tree";

const LEAF = "M0 0C5-10 18-11 24-1C17 8 6 8 0 0Z";
const LEAF_COLORS = ["#7fe0ae", "#feac25", "#70c7fc"];

export const TreeBranches = memo(function TreeBranches({
  branches,
  height,
  path,
  levelDelay,
}: {
  branches: Branch[];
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
          <stop offset="0" stopColor="#feac25" />
          <stop offset="0.45" stopColor="#4f9df5" />
          <stop offset="1" stopColor="#70c7fc" />
        </linearGradient>
      </defs>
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
              <path
                d={LEAF}
                fill={LEAF_COLORS[index % LEAF_COLORS.length]}
                transform={`translate(${branch.leaf.x} ${branch.leaf.y}) scale(${branch.leaf.side * 1.3} 1.3) rotate(-28)`}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
});
