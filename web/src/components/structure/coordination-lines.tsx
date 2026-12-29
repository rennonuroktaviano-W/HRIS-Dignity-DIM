import { memo } from "react";
import type { OrgData, OrgEnd, OrgPerson } from "@/types/structure";
import { endName, type CoordinationLine } from "@/utils/coordination";

const MARKER = "panah-koordinasi";

/**
 * Garis putus-putus di atas struktur. Kalau ada orang terpilih, garis yang
 * bukan miliknya diredupkan.
 */
export const CoordinationLines = memo(function CoordinationLines({
  lines,
  data,
  selected,
  hasNotes = false,
}: {
  lines: CoordinationLine[];
  data: OrgData;
  selected: OrgPerson | undefined;
  /** Tulisan urusannya selalu tampil, bukan hanya untuk orang terpilih. */
  hasNotes?: boolean;
}) {
  if (lines.length === 0) return null;
  const isSelected = ({ type, id }: OrgEnd) =>
    type === "person" && id === selected?.id;
  const items = lines.map((line) => ({
    ...line,
    isOwn: isSelected(line.coordination.from) || isSelected(line.coordination.to),
  }));
  const isFocused = items.some(({ isOwn }) => isOwn);
  return (
    <svg
      width={1}
      height={1}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute top-0 left-0 animate-appear overflow-visible"
    >
      <defs>
        <marker
          id={MARKER}
          viewBox="0 0 12 12"
          refX="10"
          refY="6"
          markerWidth="16"
          markerHeight="16"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path
            d="M1 1L11 6L1 11Z"
            className="fill-coordination stroke-surface"
            strokeWidth="1"
          />
        </marker>
      </defs>
      {items.map(({ coordination, path, isOwn }) => (
        <g
          key={coordination.id}
          role="img"
          aria-label={`Garis koordinasi dari ${endName(data, coordination.from)} ke ${endName(data, coordination.to)}`}
          className={`transition-opacity ${isFocused && !isOwn ? "opacity-25" : ""}`}
        >
          <path d={path} className="stroke-surface" strokeWidth={7} />
          <path
            d={path}
            className="stroke-coordination"
            strokeWidth={3}
            strokeDasharray="9 8"
            markerEnd={`url(#${MARKER})`}
          />
        </g>
      ))}
      {items.map(
        ({ coordination, label, isOwn }) =>
          coordination.note &&
          (isOwn || (hasNotes && !isFocused)) && (
            <text
              key={coordination.id}
              x={label.x}
              y={label.y}
              textAnchor="middle"
              dominantBaseline="central"
              paintOrder="stroke"
              strokeWidth={7}
              className="fill-coordination stroke-surface text-sm font-bold"
            >
              {coordination.note}
            </text>
          ),
      )}
    </svg>
  );
});
