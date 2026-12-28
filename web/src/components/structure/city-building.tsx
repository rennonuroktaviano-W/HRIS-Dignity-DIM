import { memo } from "react";
import { PersonAvatar } from "@/components/ui/person-avatar";
import type { OrgPerson } from "@/types/structure";
import { ISO, type Building, type Storey } from "@/utils/org-city";
import type { OrgUnit } from "./view";

type Look = { wall: string; roof: string; sign: string; shade: string };

const OFFICES: Look[] = [
  { wall: "bg-primary", roof: "bg-primary", sign: "text-white", shade: "bg-black/25" },
  { wall: "bg-deep", roof: "bg-deep-light", sign: "text-white", shade: "bg-black/25" },
];
const TOWER: Look = {
  wall: "bg-highlight",
  roof: "bg-highlight",
  sign: "text-content",
  shade: "bg-black/15",
};
/** Tempat menunggu untuk yang belum masuk divisi. */
const WAITING: Look = {
  wall: "bg-line",
  roof: "bg-muted",
  sign: "text-content",
  shade: "bg-black/10",
};

export const CityBuilding = memo(function CityBuilding({
  building: { node, x, y, width, height, columns, windowSize, storeys },
  look: order,
  selected,
  delay,
  onSelect,
  onOpenUnit,
}: {
  building: Building;
  look: number;
  selected: number | null;
  /** Null berarti tanpa animasi. */
  delay: number | null;
  onSelect: (person: OrgPerson) => void;
  onOpenUnit: (unit: OrgUnit) => void;
}) {
  const look =
    node.kind === "board"
      ? TOWER
      : node.kind === "loose"
        ? WAITING
        : OFFICES[order % OFFICES.length];
  const wall = (isLeft: boolean) => (
    <div
      style={{
        width,
        height,
        left: isLeft ? -width * ISO : 0,
        top: isLeft ? -height : width / 2 - height,
        transform: `matrix(${ISO}, ${isLeft ? 0.5 : -0.5}, 0, 1, 0, 0)`,
      }}
      className={`absolute origin-top-left ${look.wall}`}
    >
      {!isLeft && <div className={`absolute inset-0 ${look.shade}`} />}
      <ul className="relative">
        {storeys.map((storey) => (
          <StoreyRow
            key={storey.key}
            storey={storey}
            isLeft={isLeft}
            columns={columns}
            windowSize={windowSize}
            sign={look.sign}
            selected={selected}
            onSelect={onSelect}
            onOpenUnit={onOpenUnit}
          />
        ))}
      </ul>
    </div>
  );
  const roof = width + 10;
  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y,
        transformOrigin: `0 ${width / 2}px`,
        animation:
          delay === null
            ? undefined
            : `build 0.55s cubic-bezier(0.3, 1.3, 0.5, 1) ${delay}s backwards`,
      }}
    >
      {wall(true)}
      {wall(false)}
      <div
        style={{
          width: roof,
          height: roof,
          top: -height - roof / 2,
          transform: `matrix(${ISO}, 0.5, -${ISO}, 0.5, 0, 0)`,
        }}
        className={`absolute left-0 origin-top-left border-4 border-white/25 ${look.roof}`}
      />
    </div>
  );
});

function StoreyRow({
  storey: { height, label, departmentId, windows },
  isLeft,
  columns,
  windowSize,
  sign,
  selected,
  onSelect,
  onOpenUnit,
}: {
  storey: Storey;
  isLeft: boolean;
  columns: number;
  windowSize: number;
  sign: string;
  selected: number | null;
  onSelect: (person: OrgPerson) => void;
  onOpenUnit: (unit: OrgUnit) => void;
}) {
  const seats = isLeft ? windows.slice(0, columns) : windows.slice(columns);
  const signStyle = `absolute inset-x-2 top-1 truncate text-left text-[13px] leading-[18px] font-bold ${sign}`;
  return (
    <li style={{ height }} className="relative border-b-2 border-black/15">
      {isLeft &&
        label &&
        (departmentId ? (
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={`Departemen ${label}`}
            title={label}
            onClick={() => onOpenUnit({ type: "department", id: departmentId })}
            className={`${signStyle} hover:underline`}
          >
            {label}
          </button>
        ) : (
          <span className={signStyle}>{label}</span>
        ))}
      <ul
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        className="absolute inset-x-2 bottom-1 grid justify-items-center"
      >
        {seats.map((person, index) => (
          <li key={person?.id ?? `kosong-${index}`}>
            {person ? (
              <button
                type="button"
                data-person={person.id}
                aria-haspopup="dialog"
                aria-label={`${person.name}, ${person.position}`}
                onClick={() => onSelect(person)}
                style={{ width: windowSize, height: windowSize }}
                className={`block overflow-hidden rounded-[9px] transition-transform hover:scale-115 ${
                  person.id === selected ? "outline-4 outline-highlight" : ""
                }`}
              >
                <PersonAvatar
                  name={person.name}
                  picture={person.picture}
                  className="size-full"
                />
              </button>
            ) : (
              <span
                style={{ width: windowSize, height: windowSize }}
                className="block rounded-[9px] bg-white/20"
              />
            )}
          </li>
        ))}
      </ul>
    </li>
  );
}
