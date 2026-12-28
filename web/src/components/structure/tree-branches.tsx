import type { Branch } from "@/utils/org-tree";

const MAX_LIGHTS = 120;
const LEAF = "M0 0C5-10 18-11 24-1C17 8 6 8 0 0Z";
const LEAF_COLORS = ["#7fe0ae", "#feac25", "#70c7fc"];

export function TreeBranches({
  branches,
  bounds,
  path,
  levelDelay,
}: {
  branches: Branch[];
  bounds: { left: number; width: number; height: number };
  /** Simpul yang sedang disorot. Kosong berarti semuanya terang. */
  path: ReadonlySet<string>;
  /** Jeda tumbuh per tingkat, dalam detik. */
  levelDelay: number;
}) {
  const hasLights = branches.length <= MAX_LIGHTS;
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
          y2={Math.max(bounds.height, 500)}
        >
          <stop offset="0" stopColor="#feac25" />
          <stop offset="0.45" stopColor="#4f9df5" />
          <stop offset="1" stopColor="#70c7fc" />
        </linearGradient>
      </defs>
      {branches.map((branch, index) => {
        const isLit = branch.keys.some((key) => path.has(key));
        const delay = branch.depth * levelDelay;
        return (
          <g
            // Cabang yang berpindah tumbuh lagi dari pangkalnya.
            key={`${branch.id}:${branch.path}`}
            className="transition-opacity duration-300"
            opacity={path.size > 0 && !isLit ? 0.22 : 1}
          >
            <path
              d={branch.path}
              stroke="#70c7fc"
              strokeOpacity={isLit ? 0.45 : 0.14}
              strokeWidth={branch.width + 16}
              pathLength={1}
              strokeDasharray={1}
              style={{ animation: `grow 0.8s ease-out ${delay}s both` }}
            />
            {/* Ranting putus-putus menandai karyawan yang belum terhubung. */}
            <path
              d={branch.path}
              stroke={isLit ? "#ffffff" : "url(#batang)"}
              strokeOpacity={branch.isLoose && !isLit ? 0.65 : 1}
              strokeWidth={branch.isLoose ? 5 : branch.width}
              pathLength={branch.isLoose ? undefined : 1}
              strokeDasharray={branch.isLoose ? "0.1 13" : 1}
              style={{
                animation: branch.isLoose
                  ? `appear 0.8s ease-out ${delay + 0.2}s both`
                  : `grow 0.8s ease-out ${delay}s both`,
              }}
            />
            {hasLights && (
              <path
                d={branch.path}
                stroke="#fff3d6"
                strokeWidth={Math.max(2.5, branch.width * 0.45)}
                pathLength={1}
                strokeDasharray="0.05 1.4"
                className="motion-reduce:hidden"
                style={{
                  animation: `flow 3.6s linear ${2 + branch.depth * 0.6}s infinite both`,
                }}
              />
            )}
            {branch.leaf && (
              <g
                transform={`translate(${branch.leaf.x} ${branch.leaf.y}) scale(${branch.leaf.side * 1.3} 1.3) rotate(-28)`}
              >
                <path
                  d={LEAF}
                  fill={LEAF_COLORS[index % LEAF_COLORS.length]}
                  style={{
                    transformOrigin: "0 0",
                    animation: `bud 0.5s ease-out ${delay + 0.7}s both, sway ${3 + (index % 4) * 0.6}s ease-in-out ${delay + 1.2}s infinite alternate`,
                  }}
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
