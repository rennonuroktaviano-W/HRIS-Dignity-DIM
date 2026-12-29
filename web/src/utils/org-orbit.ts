import type {
  OrgCoordination,
  OrgData,
  OrgEnd,
  OrgPerson,
} from "@/types/structure";
import { labelPlacer, pointsPath, type CoordinationLine } from "./coordination";
import type { OrgNode } from "./org-tree";

const PERSON_GAP = 43;
/** Orang dibagi ke beberapa lingkaran kalau perusahaannya besar. */
const PEOPLE_PER_ROW = 48;
const NAME_SPACE = 84;

export type Arc = { start: number; end: number };
export type OrbitDepartment = Arc & {
  key: string;
  name: string;
  /** Null untuk yang belum masuk departemen. */
  unitId: number | null;
  people: OrgPerson[];
};
export type OrbitSector = Arc & {
  node: Extract<OrgNode, { kind: "division" | "loose" }>;
  departments: OrbitDepartment[];
};

const radians = (angle: number) => (angle * Math.PI) / 180;

/** Titik di lingkaran. Sudut nol di kanan, bertambah searah jarum jam. */
export const onCircle = (radius: number, angle: number) => ({
  x: radius * Math.cos(radians(angle)),
  y: radius * Math.sin(radians(angle)),
});

/** Membagi ruang sesuai bobot, tetapi setiap bagian mendapat batas terkecil. */
function share(total: number, weights: number[], least: number) {
  const small = new Set<number>();
  for (;;) {
    const room = total - small.size * least;
    const sum = weights.reduce(
      (all, weight, index) => (small.has(index) ? all : all + weight),
      0,
    );
    const next = weights.findIndex(
      (weight, index) => !small.has(index) && (weight / sum) * room < least,
    );
    if (next < 0) {
      return weights.map((weight, index) =>
        small.has(index) ? least : (weight / sum) * room,
      );
    }
    small.add(next);
  }
}

function departmentsOf(node: OrgNode) {
  const groups = node.children.flatMap((child) =>
    child.kind === "department"
      ? [
          {
            key: child.key,
            name: child.department.name,
            unitId: child.department.id as number | null,
            people: peopleOf(child),
          },
        ]
      : [],
  );
  const others = peopleOf(node);
  if (others.length > 0) {
    groups.push({
      key: `${node.key}-lainnya`,
      name: "Tanpa departemen",
      unitId: null,
      people: others,
    });
  }
  return groups;
}

const peopleOf = (node: OrgNode) =>
  node.children.flatMap((child) =>
    child.kind === "person" ? [child.person] : [],
  );

/** BOD di pusat, lalu divisi, departemen, dan orangnya semakin ke luar. */
export function layoutOrgOrbit(root: OrgNode) {
  const nodes = root.children.filter(
    (node): node is OrbitSector["node"] =>
      node.kind === "division" || node.kind === "loose",
  );
  const groups = nodes.map(departmentsOf);
  const weightOf = ({ people }: { people: OrgPerson[] }) =>
    Math.max(1.5, people.length);
  const gap = nodes.length === 0 ? 0 : Math.min(7, 90 / nodes.length);
  const room = 360 - gap * nodes.length;
  const widths = share(
    room,
    groups.map((list) =>
      list.reduce((sum, item) => sum + weightOf(item), list.length ? 0 : 1.5),
    ),
    Math.min(26, (room / Math.max(1, nodes.length)) * 0.6),
  );

  // Divisi pertama dipusatkan di kiri, supaya tidak tertutup panel di kanan.
  let angle = 180 - (widths[0] ?? 0) / 2;
  const sectors = nodes.map((node, index): OrbitSector => {
    const start = angle;
    const end = start + widths[index];
    angle = end + gap;
    const list = groups[index];
    const inner = Math.min(2.2, 20 / Math.max(1, list.length));
    const space = end - start - inner * (list.length - 1);
    const parts = share(
      space,
      list.map(weightOf),
      Math.min(12, (space / Math.max(1, list.length)) * 0.6),
    );
    let from = start;
    return {
      node,
      start,
      end,
      departments: list.map((item, order) => {
        const department = { ...item, start: from, end: from + parts[order] };
        from = department.end + inner;
        return department;
      }),
    };
  });

  const total = groups.flat().reduce((sum, item) => sum + item.people.length, 0);
  const lanes = Math.min(5, Math.max(1, Math.ceil(total / PEOPLE_PER_ROW)));
  const perLane = (people: OrgPerson[]) => Math.ceil(people.length / lanes);
  const base = 323;
  const people = Math.max(
    base,
    ...sectors.flatMap(({ departments }) =>
      departments.map(
        ({ people: list, start, end }) =>
          (perLane(list) * PERSON_GAP) / radians(end - start),
      ),
    ),
  );
  const extra = people - base;
  const center = 124 + extra * 0.4;
  const division = { inner: center + 10, outer: center + 90 + extra * 0.3 };
  const department = { inner: division.outer + 8, outer: people - 39 };
  const outer = people + (lanes - 1) * PERSON_GAP + 26;

  const seats = new Map<
    number,
    { x: number; y: number; angle: number; sector: string }
  >();
  for (const { node, departments } of sectors) {
    for (const { people: list, start, end } of departments) {
      const columns = perLane(list);
      list.forEach((person, index) => {
        const lane = Math.floor(index / columns);
        const at = start + (((index % columns) + 0.5) * (end - start)) / columns;
        seats.set(person.id, {
          ...onCircle(people + lane * PERSON_GAP, at),
          angle: at,
          sector: node.key,
        });
      });
    }
  }

  const radius = outer + NAME_SPACE;
  return {
    sectors,
    seats,
    hasNames: lanes === 1,
    /** Tulisan ikut membesar kalau cincinnya melebar. */
    textScale: 1 + Math.min(0.8, extra / 500),
    radii: { center, division, department, people, outer },
    /** Titik pusat berada di x 0 dan y sejauh ini dari atas. */
    middle: radius,
    bounds: { left: -radius, width: radius * 2, height: radius * 2 },
  };
}

/** Bentuk cincin sebagian dengan sudut membulat. */
export function ringPath(inner: number, outer: number, { start, end }: Arc) {
  const corner = Math.min(12, (radians(end - start) * inner) / 3);
  const point = (radius: number, angle: number) => {
    const { x, y } = onCircle(radius, angle);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const turn = (radius: number) => (corner / radius) * (180 / Math.PI);
  const [far, near] = [turn(outer), turn(inner)];
  const isLarge = (from: number, to: number) => (to - from > 180 ? 1 : 0);
  return [
    `M${point(outer, start + far)}`,
    `A${outer} ${outer} 0 ${isLarge(start + far, end - far)} 1 ${point(outer, end - far)}`,
    `Q${point(outer, end)} ${point(outer - corner, end)}`,
    `L${point(inner + corner, end)}`,
    `Q${point(inner, end)} ${point(inner, end - near)}`,
    `A${inner} ${inner} 0 ${isLarge(start + near, end - near)} 0 ${point(inner, start + near)}`,
    `Q${point(inner, start)} ${point(inner + corner, start)}`,
    `L${point(outer - corner, start)}`,
    `Q${point(outer, start)} ${point(outer, start + far)}Z`,
  ].join("");
}

/** Jalur tulisan melengkung. Di separuh bawah dibalik supaya tetap terbaca. */
export function labelPath(radius: number, { start, end }: Arc, size: number) {
  const middle = (start + end) / 2;
  const reach = Math.min(85, (end - start) / 2 + 12);
  const isBelow = ((middle % 360) + 360) % 360 < 180;
  const line = radius + (isBelow ? size : -size) * 0.35;
  const from = onCircle(line, isBelow ? middle + reach : middle - reach);
  const to = onCircle(line, isBelow ? middle - reach : middle + reach);
  return `M${from.x.toFixed(1)} ${from.y.toFixed(1)}A${line} ${line} 0 0 ${isBelow ? 0 : 1} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

/** Memendekkan nama supaya muat di lengkungannya. Kosong kalau tidak muat. */
export function fitLabel(text: string, radius: number, arc: Arc, size: number) {
  const room = Math.floor(
    (radians(arc.end - arc.start) * radius - 8) / (size * 0.58),
  );
  if (text.length <= room) return text;
  return room < 4 ? "" : `${text.slice(0, room - 1).trim()}…`;
}

const smooth = (value: number) => value * value * (3 - 2 * value);
const STEPS = 48;

/** Garis koordinasi mengitari orbit di luar wajah, supaya nama tetap terbaca. */
export function layoutOrbitLines(
  coordinations: OrgCoordination[],
  { people, divisions }: OrgData,
  { sectors, seats, radii }: ReturnType<typeof layoutOrgOrbit>,
): CoordinationLine[] {
  const ring = (radii.division.inner + radii.division.outer) / 2 + 6;

  /** Sudut null berarti di pusat, jadi bisa ditarik dari arah mana saja. */
  function find({ type, id }: OrgEnd) {
    const seat = type === "person" ? seats.get(id) : undefined;
    if (seat) return { radius: Math.hypot(seat.x, seat.y), angle: seat.angle };
    if (type === "person") {
      const person = people.find((item) => item.id === id);
      if (person?.boardLevel) return { radius: radii.center, angle: null };
    }
    const divisionId =
      type === "division"
        ? id
        : divisions.find(({ headId }) => headId === id)?.id;
    const sector = sectors.find(({ node }) => node.key === `divisi-${divisionId}`);
    if (!sector) return undefined;
    const middle = (sector.start + sector.end) / 2;
    return type === "person"
      ? { radius: ring + 22, angle: middle }
      : { radius: radii.division.outer, angle: middle + (sector.end - middle) / 2 };
  }

  const placeLabel = labelPlacer();
  return coordinations.flatMap((coordination, index) => {
    const from = find(coordination.from);
    const to = find(coordination.to);
    if (!from || !to) return [];
    // Dua orang BOD sama-sama di pusat, tidak ada jarak untuk digambar.
    if (from.angle === null && to.angle === null) return [];
    const isSpoke = from.angle === null || to.angle === null;
    const start = from.angle ?? to.angle!;
    const turn = ((((to.angle ?? start) - start + 180) % 360) + 360) % 360 - 180;
    const isInner =
      from.radius <= radii.division.outer && to.radius <= radii.division.outer;
    const rim = isInner
      ? radii.division.outer + 4
      : radii.outer + 6 + (Math.abs(turn) / 180) * 40 + (index % 4) * 8;
    // Berhenti di tepi wajah: sisi luar, atau sisi dalam kalau dari pusat.
    const edge = (radius: number) =>
      radius > radii.division.outer ? radius + (isSpoke ? -20 : 20) : radius;
    const [near, far] = [edge(from.radius), edge(to.radius)];
    const points = Array.from({ length: STEPS + 1 }, (_, step) => {
      const t = step / STEPS;
      const base = near + (far - near) * t;
      // Keluar dari kursinya dulu, berputar, lalu masuk ke tujuannya.
      const lift = isSpoke ? 0 : smooth(Math.min(1, Math.min(t, 1 - t) * 5));
      const along = smooth(Math.min(1, Math.max(0, (t - 0.1) / 0.8)));
      return onCircle(base + (rim - base) * lift, start + turn * along);
    });
    return [
      {
        coordination,
        path: pointsPath(points),
        label: placeLabel(
          coordination.note,
          (t) => points[Math.round(t * STEPS)],
        ),
      },
    ];
  });
}
