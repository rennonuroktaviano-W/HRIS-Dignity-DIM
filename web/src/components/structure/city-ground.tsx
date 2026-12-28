import { memo } from "react";
import { ISO, ROAD, type OrgCityLayout } from "@/utils/org-city";

const LEAF = "M-17-24V-36A17 17 0 0 1 0-53H17V-41A17 17 0 0 1 0-24Z";
/** Letak pohon di taman, dihitung dari tengah petaknya. */
const GROVE = [
  [-0.26, -0.26],
  [0.08, -0.3],
  [-0.3, 0.1],
  [0.26, 0.02],
  [0, 0.28],
];

/** Tanah, jalan, dan taman. Digambar datar lalu dimiringkan. */
export const CityGround = memo(function CityGround({
  city: { cell, columns, rows, top, lots },
}: {
  city: OrgCityLayout;
}) {
  const start = -cell / 2;
  const width = columns * cell;
  const depth = rows * cell;
  const roads = [
    ...Array.from({ length: columns - 1 }, (_, index) => {
      const x = start + (index + 1) * cell;
      return `M${x} ${start + 34}V${start + depth - 34}`;
    }),
    ...Array.from({ length: rows - 1 }, (_, index) => {
      const y = start + (index + 1) * cell;
      return `M${start + 34} ${y}H${start + width - 34}`;
    }),
  ].join("");
  return (
    <svg
      aria-hidden="true"
      width={1}
      height={1}
      className="pointer-events-none absolute left-0 overflow-visible"
      style={{ top }}
    >
      <g transform={`matrix(${ISO} .5 -${ISO} .5 0 0)`}>
        <rect
          x={start}
          y={start}
          width={width}
          height={depth}
          rx={64}
          className="fill-surface"
        />
        {lots.map(({ key, column, row, size, isPark }) => (
          <rect
            key={key}
            x={column * cell - size / 2}
            y={row * cell - size / 2}
            width={size}
            height={size}
            rx={34}
            className={isPark ? "fill-highlight-soft" : "fill-canvas"}
          />
        ))}
        <path
          d={roads}
          strokeWidth={ROAD - 12}
          strokeLinecap="round"
          className="stroke-line"
        />
        <path
          d={roads}
          strokeWidth={3}
          strokeDasharray="12 14"
          className="stroke-surface"
        />
      </g>
      {lots.flatMap(({ key, column, row, size, isPark }) =>
        (isPark ? GROVE : [[-0.43, 0.43]]).map(([dx, dy], index) => {
          const x = column * cell + dx * size;
          const y = row * cell + dy * size;
          return (
            <g
              key={`${key}-${index}`}
              transform={`translate(${((x - y) * ISO).toFixed(1)} ${((x + y) / 2).toFixed(1)})`}
            >
              <path
                d="M0 0V-22"
                strokeWidth={5}
                strokeLinecap="round"
                className="stroke-deep"
              />
              <path
                d={LEAF}
                className={index % 2 ? "fill-highlight" : "fill-primary"}
              />
            </g>
          );
        }),
      )}
    </svg>
  );
});
