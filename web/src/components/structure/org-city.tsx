import { useCallback, useMemo } from "react";
import { usePanZoom } from "@/hooks/use-pan-zoom";
import type { OrgPerson } from "@/types/structure";
import { layoutCityLines, layoutOrgCity } from "@/utils/org-city";
import { SkylineBackdrop } from "./backdrop-skyline";
import { CityBuilding } from "./city-building";
import { CityGround } from "./city-ground";
import { CitySign } from "./city-sign";
import { CoordinationLines } from "./coordination-lines";
import { NameTip } from "./name-tip";
import { StructureStage } from "./structure-stage";
import { usePointedPerson } from "./use-pointed-person";
import { MAX_ANIMATED, type StructureViewProps } from "./view";

const DELAY = 0.09;

/** BOD menjadi menara, divisi menjadi gedung, departemen menjadi lantainya. */
export function OrgCity({
  data,
  tree: { root },
  company,
  coordinations,
  selected,
  panel,
  isFresh,
  onSelect,
  onOpenUnit,
}: StructureViewProps) {
  const city = useMemo(() => layoutOrgCity(root), [root]);
  const lines = useMemo(
    () => layoutCityLines(coordinations, city),
    [coordinations, city],
  );
  const panZoom = usePanZoom(city.bounds, 0.45);
  const { centerOn } = panZoom;
  const { pointed, watch } = usePointedPerson();
  const isAnimated = isFresh && data.people.length <= MAX_ANIMATED;
  const shown = data.people.find(({ id }) => id === pointed) ?? selected;

  const open = useCallback(
    (person: OrgPerson) => {
      const seat = city.seats.get(person.id);
      if (seat) centerOn(seat.x, seat.y, true, 1.2);
      onSelect(person);
    },
    [city, centerOn, onSelect],
  );

  return (
    <StructureStage
      label="Kota struktur perusahaan"
      backdrop={<SkylineBackdrop />}
      panZoom={panZoom}
      people={data.people}
      onFind={open}
      panel={panel}
    >
      <div {...watch}>
        <CityGround city={city} />
        {city.buildings.map((building, index) => (
          <CityBuilding
            key={building.node.key}
            building={building}
            look={index}
            selected={selected?.id ?? null}
            delay={isAnimated ? index * DELAY : null}
            onSelect={open}
            onOpenUnit={onOpenUnit}
          />
        ))}
        {city.buildings.map((building, index) => (
          <CitySign
            key={building.node.key}
            building={building}
            company={company}
            delay={isAnimated ? index * DELAY + 0.35 : null}
            onSelect={open}
            onOpenUnit={onOpenUnit}
          />
        ))}
        <CoordinationLines lines={lines} data={data} selected={selected} />
        <NameTip person={shown} at={city.seats.get(shown?.id ?? 0)} />
      </div>
    </StructureStage>
  );
}
