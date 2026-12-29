import type { OrgCoordination, OrgData, OrgEnd } from "@/types/structure";

export type Point = { x: number; y: number };

/** Garis koordinasi yang siap digambar. */
export type CoordinationLine = {
  coordination: OrgCoordination;
  path: string;
  /** Titik tengah garis, tempat tulisan urusannya. */
  label: Point;
};

export const isSameEnd = (a: OrgEnd, b: OrgEnd) =>
  a.type === b.type && a.id === b.id;

export function endName({ people, divisions }: OrgData, end: OrgEnd) {
  if (end.type === "person") {
    return people.find(({ id }) => id === end.id)?.name ?? "";
  }
  const division = divisions.find(({ id }) => id === end.id);
  return division ? `Divisi ${division.name}` : "";
}

/** Titik di kurva Bezier, `t` dari 0 sampai 1. */
export function onCurve([a, b, c, d]: Point[], t: number): Point {
  const rest = 1 - t;
  const mix = (key: "x" | "y") =>
    rest ** 3 * a[key] +
    3 * rest ** 2 * t * b[key] +
    3 * rest * t ** 2 * c[key] +
    t ** 3 * d[key];
  return { x: mix("x"), y: mix("y") };
}

const write = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

export const curvePath = ([a, b, c, d]: Point[]) =>
  `M${write(a)}C${write(b)} ${write(c)} ${write(d)}`;

export const pointsPath = (points: Point[]) => `M${points.map(write).join("L")}`;

const LABEL_SPOTS = [0.5, 0.36, 0.64, 0.25, 0.75];

/** Memilih tempat tulisan yang tidak menimpa tulisan garis lain. */
export function labelPlacer() {
  const taken: Point[] = [];
  return (note: string | null, at: (t: number) => Point) => {
    const spots = LABEL_SPOTS.map(at);
    if (!note) return spots[0];
    const spot =
      spots.find((one) =>
        taken.every(
          ({ x, y }) => Math.abs(x - one.x) > 170 || Math.abs(y - one.y) > 24,
        ),
      ) ?? spots[0];
    taken.push(spot);
    return spot;
  };
}
