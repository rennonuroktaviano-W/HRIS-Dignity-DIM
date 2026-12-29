import type { OrgCoordination, OrgEnd, OrgPerson } from "@/types/structure";
import {
  curvePath,
  labelPlacer,
  onCurve,
  type CoordinationLine,
  type Point,
} from "./coordination";
import type { BoardNode, OrgNode } from "./org-tree";

/** Lebar satu langkah datar di layar pada sudut pandang miring. */
export const ISO = 0.866;
/** Lebar jalan di antara blok. */
export const ROAD = 56;
const FACE_PADDING = 8;
const TOWER_STOREYS = 5;

export type Storey = {
  key: string;
  /** Nama departemen, hanya di lantai teratasnya. */
  label: string | null;
  departmentId: number | null;
  height: number;
  /** Isi jendela dinding kiri lalu kanan. Null berarti kosong. */
  windows: (OrgPerson | null)[];
};

export type Building = {
  node: OrgNode;
  /** Titik tengah alasnya di layar. */
  x: number;
  y: number;
  width: number;
  height: number;
  columns: number;
  windowSize: number;
  /** Dari lantai teratas ke bawah. */
  storeys: Storey[];
};

/** Tepi bawah papan nama, sedikit di atas tengah atap. */
export const signTop = ({ y, height, width }: Building) =>
  y - height - width * 0.12;

export type Lot = { key: string; column: number; row: number; size: number };

const chunk = <T>(items: T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );

const fill = (people: OrgPerson[], length: number) =>
  Array.from({ length }, (_, index) => people[index] ?? null);

type Shape = Omit<Building, "x" | "y">;

function measure(
  node: OrgNode,
  columns: number,
  windowSize: number,
  storeys: Storey[],
): Shape {
  return {
    node,
    columns,
    windowSize,
    storeys,
    width: columns * (windowSize + 8) + FACE_PADDING * 2,
    height: storeys.reduce((sum, storey) => sum + storey.height, 0),
  };
}

/** Menara BOD. CEO di lantai teratas, Direktur di bawahnya. */
function tower(node: BoardNode): Shape {
  const rows = [...chunk(node.ceos, 4), ...chunk(node.directors, 4)];
  while (rows.length < TOWER_STOREYS) rows.push([]);
  return measure(
    node,
    2,
    44,
    rows.map((people, index) => ({
      key: String(index),
      label: null,
      departmentId: null,
      height: 58,
      windows: fill(people, 4),
    })),
  );
}

/** Satu gedung per divisi, satu departemen satu lantai atau lebih. */
function office(node: OrgNode): Shape {
  const groups = node.children.flatMap((child) =>
    child.kind === "department"
      ? [
          {
            key: child.key,
            label: child.department.name,
            departmentId: child.department.id,
            people: peopleOf(child),
          },
        ]
      : [],
  );
  const others = peopleOf(node);
  if (others.length > 0 || groups.length === 0) {
    groups.push({
      key: "lainnya",
      label:
        others.length === 0
          ? "Masih kosong"
          : node.kind === "loose"
            ? ""
            : "Tanpa departemen",
      departmentId: 0,
      people: others,
    });
  }
  const largest = Math.max(...groups.map(({ people }) => people.length));
  const columns = Math.min(6, Math.max(3, Math.ceil(largest / 2)));
  const storeys = groups.flatMap(({ key, label, departmentId, people }) => {
    const rows = chunk(people, columns * 2);
    return (rows.length === 0 ? [[]] : rows).map((row, index) => ({
      key: `${key}-${index}`,
      label: index === 0 ? label : null,
      departmentId: departmentId || null,
      height: index === 0 ? 62 : 42,
      windows: fill(row, columns * 2),
    }));
  });
  return measure(node, columns, 30, storeys);
}

const peopleOf = (node: OrgNode) =>
  node.children.flatMap((child) =>
    child.kind === "person" ? [child.person] : [],
  );

/** Petak kota setelah menara, melebar ke dua arah supaya tetap berbentuk wajik. */
function lotsFor(total: number) {
  const lots: { column: number; row: number }[] = [];
  for (let ring = 1; lots.length < total; ring += 1) {
    for (let step = 0; step < ring; step += 1) {
      lots.push({ column: ring, row: step }, { column: step, row: ring });
    }
    lots.push({ column: ring, row: ring });
  }
  return lots
    .slice(0, total)
    .sort((a, b) => a.column + a.row - (b.column + b.row));
}

/** Menghitung letak menara, gedung, jalan, dan taman. */
export function layoutOrgCity(root: BoardNode) {
  const main = tower(root);
  // Gedung tinggi ditaruh di belakang, supaya tidak menutupi yang lain.
  const offices = root.children
    .map(office)
    .sort((a, b) => b.height - a.height);
  const places = lotsFor(offices.length);
  const widest = Math.max(main.width, ...offices.map(({ width }) => width));
  const front = Math.max(0, ...offices.slice(2).map(({ height }) => height));
  const cell = widest + Math.min(270, Math.max(150, front + 56));
  const columns = Math.max(0, ...places.map(({ column }) => column)) + 1;
  const rows = Math.max(0, ...places.map(({ row }) => row)) + 1;
  // Papan nama di atas menara ikut dihitung.
  const top = Math.max(main.height + main.width / 2 + 60, cell / 2);

  const at = (column: number, row: number) => ({
    x: (column - row) * cell * ISO,
    y: ((column + row) * cell) / 2 + top,
  });
  const buildings: Building[] = [
    { ...main, ...at(0, 0) },
    ...offices.map((shape, index) => ({
      ...shape,
      ...at(places[index].column, places[index].row),
    })),
  ];

  const isBuilt = (column: number, row: number) =>
    (column === 0 && row === 0) ||
    places.some((place) => place.column === column && place.row === row);
  const lots: (Lot & { isPark: boolean })[] = [];
  for (let column = 0; column < columns; column += 1) {
    for (let row = 0; row < rows; row += 1) {
      lots.push({
        key: `${column}-${row}`,
        column,
        row,
        size: cell - ROAD - 28,
        isPark: !isBuilt(column, row),
      });
    }
  }

  const seats = new Map<number, { x: number; y: number }>();
  for (const building of buildings) {
    const { width, columns: across, windowSize } = building;
    let y = building.y - building.height;
    for (const storey of building.storeys) {
      const middle = y + storey.height - 6 - windowSize / 2;
      storey.windows.forEach((person, index) => {
        if (!person) return;
        const along =
          FACE_PADDING +
          (((index % across) + 0.5) * (width - FACE_PADDING * 2)) / across;
        const isLeft = index < across;
        seats.set(person.id, {
          x: building.x + (isLeft ? along - width : along) * ISO,
          y: middle + (isLeft ? along : width - along) / 2,
        });
      });
      y += storey.height;
    }
  }
  // Head tampil di papan nama gedungnya, kecuali dia juga anggota BOD.
  for (const building of buildings) {
    const { node, x } = building;
    if (node.kind !== "division" || !node.head || seats.has(node.head.id)) {
      continue;
    }
    seats.set(node.head.id, { x: x - 40, y: signTop(building) - 30 });
  }

  return {
    cell,
    columns,
    rows,
    top,
    lots,
    buildings,
    seats,
    bounds: {
      left: -rows * cell * ISO,
      width: (columns + rows) * cell * ISO,
      height: top + ((columns + rows - 1) * cell) / 2,
    },
  };
}

export type OrgCityLayout = ReturnType<typeof layoutOrgCity>;

/** Garis koordinasi melengkung di atas gedung, seperti kabel. */
export function layoutCityLines(
  coordinations: OrgCoordination[],
  { buildings, seats }: OrgCityLayout,
): CoordinationLine[] {
  const find = ({ type, id }: OrgEnd): Point | undefined => {
    if (type === "person") {
      const seat = seats.get(id);
      // Berhenti di atas jendela, supaya wajahnya tidak tertutup.
      return seat && { x: seat.x, y: seat.y - 22 };
    }
    const building = buildings.find(({ node }) => node.key === `divisi-${id}`);
    return building && { x: building.x, y: building.y - building.height };
  };
  const placeLabel = labelPlacer();
  return coordinations.flatMap((coordination, index) => {
    const from = find(coordination.from);
    const to = find(coordination.to);
    if (!from || !to) return [];
    const top =
      Math.min(from.y, to.y) -
      24 -
      Math.abs(to.x - from.x) * 0.3 -
      (index % 4) * 16;
    const curve = [
      from,
      { x: from.x + (to.x - from.x) * 0.2, y: top },
      { x: to.x - (to.x - from.x) * 0.2, y: top },
      to,
    ];
    return [
      {
        coordination,
        path: curvePath(curve),
        label: placeLabel(coordination.note, (t) => onCurve(curve, t)),
      },
    ];
  });
}
