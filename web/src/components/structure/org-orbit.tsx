import { useMemo, useState } from "react";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { usePanZoom } from "@/hooks/use-pan-zoom";
import type { OrgPerson } from "@/types/structure";
import {
  layoutOrbitLines,
  layoutOrgOrbit,
  onCircle,
  type OrbitSector,
} from "@/utils/org-orbit";
import { SpaceBackdrop } from "./backdrop-space";
import { CoordinationLines } from "./coordination-lines";
import { DivisionPanel } from "./division-panel";
import { NameTip } from "./name-tip";
import { OrbitCenter } from "./orbit-center";
import { OrbitRings } from "./orbit-rings";
import { StructureStage } from "./structure-stage";
import { usePointedPerson } from "./use-pointed-person";
import { MAX_ANIMATED, type StructureViewProps } from "./view";

/** BOD di pusat, dikelilingi divisi, departemen, lalu orangnya. */
export function OrgOrbit({
  data,
  tree: { root },
  company,
  coordinations,
  selected,
  panel,
  isFresh,
  onTouch,
  onSelect,
  onOpenUnit,
}: StructureViewProps) {
  const orbit = useMemo(() => layoutOrgOrbit(root), [root]);
  const lines = useMemo(
    () => layoutOrbitLines(coordinations, data, orbit),
    [coordinations, data, orbit],
  );
  const { sectors, seats, middle, radii } = orbit;
  const panZoom = usePanZoom(orbit.bounds, 0.5);
  // Divisi yang menyala dan rinciannya terbuka.
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const { pointed, watch } = usePointedPerson();
  const active = sectors.find(({ node }) => node.key === activeKey);
  const shown = data.people.find(({ id }) => id === pointed) ?? selected;
  const isAnimated = isFresh && data.people.length <= MAX_ANIMATED;
  const headRadius = (radii.division.inner + radii.division.outer) / 2 + 6;

  /** Letak kursi. BOD ada di pusat, head ada di cincin divisi. */
  function seatOf(person: OrgPerson | undefined) {
    if (!person) return undefined;
    const seat = seats.get(person.id);
    if (seat || person.boardLevel) return seat ?? { x: 0, y: 0 };
    const sector = sectors.find(
      ({ node }) =>
        node.kind === "division" && node.division.headId === person.id,
    );
    return (
      sector && onCircle(headRadius, (sector.start + sector.end) / 2)
    );
  }

  function open(person: OrgPerson) {
    const seat = seatOf(person);
    if (seat) panZoom.centerOn(seat.x, seat.y + middle, true, 1);
    onSelect(person);
  }

  function activate(sector: OrbitSector) {
    onTouch();
    if (sector === active) {
      setActiveKey(null);
      return;
    }
    const { x, y } = onCircle(
      radii.division.outer * 0.6,
      (sector.start + sector.end) / 2,
    );
    setActiveKey(sector.node.key);
    panZoom.centerOn(x, y + middle, true);
  }

  const face = (person: OrgPerson, x: number, y: number, size: number) => (
    <li key={person.id}>
      <button
        type="button"
        data-person={person.id}
        aria-haspopup="dialog"
        aria-label={`${person.name}, ${person.position}`}
        onClick={() => open(person)}
        style={{ left: x - size / 2, top: y - size / 2 }}
        className={`absolute rounded-full transition-transform hover:scale-118 ${
          person.id === selected?.id ? "outline-4 outline-primary" : ""
        }`}
      >
        <PersonAvatar
          name={person.name}
          picture={person.picture}
          className={size > 40 ? "size-11 rounded-full" : "size-9.5 rounded-full"}
        />
      </button>
    </li>
  );
  const spin = (delay: number) =>
    isAnimated
      ? {
          animation: `orbit 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) ${delay}s backwards`,
        }
      : undefined;

  return (
    <StructureStage
      label="Orbit struktur perusahaan"
      backdrop={<SpaceBackdrop />}
      panZoom={panZoom}
      people={data.people}
      onFind={open}
      panel={
        panel ??
        (active && (
          <DivisionPanel
            key={active.node.key}
            sector={active}
            onSelect={open}
            onOpenUnit={onOpenUnit}
            onClose={() => setActiveKey(null)}
          />
        ))
      }
    >
      <div {...watch} className="absolute left-0" style={{ top: middle }}>
        <OrbitRings
          orbit={orbit}
          activeKey={activeKey}
          spin={spin}
          onActivate={activate}
        />
        <ul className="absolute" style={spin(0.1)}>
          {sectors.map(({ node, start, end }) => {
            if (node.kind !== "division" || !node.head) return null;
            const { x, y } = onCircle(headRadius, (start + end) / 2);
            return face(node.head, x, y, 44);
          })}
        </ul>
        <ul className="absolute" style={spin(0.3)}>
          {sectors.flatMap(({ departments }) =>
            departments.flatMap(({ people }) =>
              people.map((person) => {
                const seat = seats.get(person.id)!;
                return face(person, seat.x, seat.y, 38);
              }),
            ),
          )}
        </ul>
        <OrbitCenter
          board={root}
          company={company}
          radius={radii.center}
          selected={selected?.id ?? null}
          isAnimated={isAnimated}
          onSelect={open}
        />
        <CoordinationLines lines={lines} data={data} selected={selected} />
        {!shown?.boardLevel && <NameTip person={shown} at={seatOf(shown)} />}
      </div>
    </StructureStage>
  );
}
