import { useId, type CSSProperties, type KeyboardEvent } from "react";
import {
  fitLabel,
  labelPath,
  onCircle,
  ringPath,
  type Arc,
  type layoutOrgOrbit,
  type OrbitSector,
} from "@/utils/org-orbit";

const nameOf = ({ node }: OrbitSector) =>
  node.kind === "division" ? node.division.name : "Belum masuk divisi";

export function OrbitRings({
  orbit: { sectors, seats, hasNames, radii, textScale },
  activeKey,
  spin,
  onActivate,
}: {
  orbit: ReturnType<typeof layoutOrgOrbit>;
  activeKey: string | null;
  spin: (delay: number) => CSSProperties | undefined;
  onActivate: (sector: OrbitSector) => void;
}) {
  const { division, department, people, outer } = radii;
  const middle = (department.inner + department.outer) / 2;
  const active = sectors.find(({ node }) => node.key === activeKey);

  const look = (sector: OrbitSector, isInner: boolean) => {
    if (sector === active) {
      return isInner
        ? "fill-highlight text-content"
        : "fill-highlight-soft text-content";
    }
    if (sector.node.kind === "loose") return "fill-line text-content";
    return isInner ? "fill-deep text-white" : "fill-primary text-white";
  };
  const press = (sector: OrbitSector) => ({
    onClick: () => onActivate(sector),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      onActivate(sector);
    },
  });

  return (
    <svg
      width={1}
      height={1}
      className="absolute top-0 left-0 overflow-visible"
    >
      {/* Alas terang, supaya jarak antar cincin terlihat di langit gelap. */}
      <circle r={people - 26} className="fill-canvas" style={spin(0.1)} />
      <circle
        r={(people - 26 + outer) / 2}
        strokeWidth={outer - people + 26}
        className="fill-none stroke-tint"
        style={spin(0.3)}
      />
      <g style={spin(0.1)}>
        {sectors.map((sector) => (
          <g
            key={sector.node.key}
            role="button"
            tabIndex={0}
            aria-expanded={sector === active}
            aria-label={`${nameOf(sector)}, ${sector.node.size} orang`}
            {...press(sector)}
            className={`cursor-pointer transition-[filter] hover:brightness-110 ${look(sector, true)}`}
          >
            <title>{nameOf(sector)}</title>
            <path d={ringPath(division.inner, division.outer, sector)} />
            <Label
              text={nameOf(sector)}
              radius={division.inner + 14 * textScale}
              arc={sector}
              size={15 * textScale}
            />
          </g>
        ))}
      </g>
      <g style={spin(0.2)}>
        {sectors.flatMap((sector) =>
          sector.departments.map((item) => (
            // Tombolnya sudah ada di cincin divisi dan di panelnya.
            <g
              key={item.key}
              onClick={() => onActivate(sector)}
              className={`cursor-pointer transition-[filter] hover:brightness-110 ${look(sector, false)}`}
            >
              <title>{`${item.name}, ${item.people.length} orang`}</title>
              <path d={ringPath(department.inner, department.outer, item)} />
              <Label text={item.name} radius={middle} arc={item} size={14 * textScale} />
            </g>
          )),
        )}
      </g>
      {active && hasNames && (
        <g className="fill-white text-sm font-semibold">
          {active.departments.flatMap((item) =>
            item.people.map((person) => {
              const { angle } = seats.get(person.id)!;
              const { x, y } = onCircle(outer + 8, angle);
              const turn = ((angle % 360) + 360) % 360;
              const isLeft = turn > 90 && turn < 270;
              return (
                <text
                  key={person.id}
                  aria-hidden="true"
                  x={x}
                  y={y}
                  textAnchor={isLeft ? "end" : "start"}
                  dominantBaseline="central"
                  transform={`rotate(${isLeft ? angle - 180 : angle} ${x} ${y})`}
                >
                  {person.name.split(" ")[0].slice(0, 12)}
                </text>
              );
            }),
          )}
        </g>
      )}
    </svg>
  );
}

/** Tulisan yang mengikuti lengkungan cincinnya. */
function Label({
  text,
  radius,
  arc,
  size,
}: {
  text: string;
  radius: number;
  arc: Arc;
  size: number;
}) {
  const id = useId();
  const label = fitLabel(text, radius, arc, size);
  if (!label) return null;
  return (
    <>
      <path id={id} d={labelPath(radius, arc, size)} fill="none" />
      <text
        aria-hidden="true"
        textAnchor="middle"
        fontSize={size}
        fill="currentColor"
        className="font-bold"
      >
        <textPath href={`#${id}`} startOffset="50%">
          {label}
        </textPath>
      </text>
    </>
  );
}
