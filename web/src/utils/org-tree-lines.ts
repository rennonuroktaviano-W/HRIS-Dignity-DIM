import type { OrgCoordination, OrgEnd } from "@/types/structure";
import {
  labelPlacer,
  pointsPath,
  type CoordinationLine,
  type Point,
} from "./coordination";
import {
  BOARD,
  type Box,
  type buildOrgTree,
  type layoutOrgTree,
  type PlacedNode,
} from "./org-tree";

/** Yang sebaiknya tidak dilewati garis. Tanpa `cost` berarti kartu. */
type Wall = Box & { cost?: number };
/** `box` adalah kursinya, `card` kartu tempat kursi itu berada. */
type End = { card: PlacedNode; box: Box; key: string };
/** Garis lurus mendatar atau tegak: letaknya, lalu awal dan akhirnya. */
type Segment = { isFlat: boolean; at: number; from: number; to: number };
/** Cara garis keluar dari kartu. `turn` adalah titik belok pertamanya. */
type Exit = { edge: Point; turn: Point; cost: number };

/** Jarak jalur garis dari tepi kartu. */
const LANES = [11, 22, 33];
/** Ujung panah butuh garis lurus yang sedikit lebih panjang. */
const ARROW_LANES = [20, 31];
/** Geseran di tepi kartu, supaya beberapa garis tidak bertumpuk. */
const SHIFTS = [0, 16, -16];
/** Garis sejajar yang lebih dekat dari ini terlihat menempel. */
const CLOSE = 8;

const COST = { bend: 24, card: 6000, stem: 500, overlap: 6, cross: 14 };

/** Bagian kursi head di bawah kartu divisi. */
const headSeat = ({ x, y, width, height }: PlacedNode): Box => ({
  x: x + 6,
  y: y + height - 66,
  width: width - 12,
  height: 60,
});

/** Letak setiap kursi di dalam kotak BOD. */
function boardSeats({ node, x, y, width }: PlacedNode) {
  const seats = new Map<number, Box>();
  if (node.kind !== "board") return seats;
  const { padding, header, seat, gap, link, perRow } = BOARD;
  let top = y + padding + header;
  for (const people of [node.ceos, node.directors]) {
    people.forEach(({ id }, index) => {
      const row = Math.floor(index / perRow);
      const across = Math.min(perRow, people.length - row * perRow);
      const left = x + (width - across * (seat.width + gap) + gap) / 2;
      seats.set(id, {
        ...seat,
        x: left + (index % perRow) * (seat.width + gap),
        y: top + row * (seat.height + gap),
      });
    });
    const rows = Math.ceil(people.length / perRow);
    if (rows > 0) top += rows * (seat.height + gap) - gap + link;
  }
  return seats;
}

/** Isi kartu yang tidak boleh dilewati garis dari kursi di dalamnya. */
function partsOf(card: PlacedNode): Box[] {
  const { x, y, width, height } = card;
  if (card.node.kind === "board") {
    const { padding, header } = BOARD;
    return [
      { x: x + padding, y: y + padding, width: width - padding * 2, height: header },
      ...boardSeats(card).values(),
    ];
  }
  return [{ x, y, width, height: height - 66 }, headSeat(card)];
}

const segment = (a: Point, b: Point): Segment =>
  a.y === b.y
    ? { isFlat: true, at: a.y, from: Math.min(a.x, b.x), to: Math.max(a.x, b.x) }
    : { isFlat: false, at: a.x, from: Math.min(a.y, b.y), to: Math.max(a.y, b.y) };

const segmentsOf = (points: Point[]) =>
  points.slice(1).map((point, index) => segment(points[index], point));

/**
 * Menghitung biaya garis: panjangnya, ditambah denda untuk semua yang membuatnya
 * sulit dibaca. Yang ada di satu baris atau kolom hanya disaring sekali.
 */
function makeField(walls: Wall[], drawn: Segment[]) {
  const scan = (isFlat: boolean, at: number) => ({
    walls: walls.flatMap(({ x, y, width, height, cost = COST.card }) => {
      const [side, sideEnd, from, to] = isFlat
        ? [y, y + height, x, x + width]
        : [x, x + width, y, y + height];
      // Garis yang hanya menyentuh tepi kartu tidak dihitung menabrak.
      const isHit = at > side + 1 && at < sideEnd - 1;
      return isHit ? [{ from: from + 1, to: to - 1, cost }] : [];
    }),
    beside: drawn.filter(
      (other) => other.isFlat === isFlat && Math.abs(other.at - at) < CLOSE,
    ),
    crossing: drawn
      .filter(
        (other) => other.isFlat !== isFlat && at > other.from && at < other.to,
      )
      .map((other) => other.at),
  });
  const rows = new Map<number, ReturnType<typeof scan>>();
  const columns = new Map<number, ReturnType<typeof scan>>();
  return ({ isFlat, at, from, to }: Segment) => {
    if (from === to) return 0;
    const known = isFlat ? rows : columns;
    const line = known.get(at) ?? scan(isFlat, at);
    known.set(at, line);
    let cost = to - from;
    for (const wall of line.walls) {
      if (to > wall.from && from < wall.to) cost += wall.cost;
    }
    for (const other of line.beside) {
      const shared = Math.min(to, other.to) - Math.max(from, other.from);
      if (shared > 0) cost += 40 + shared * COST.overlap;
    }
    for (const other of line.crossing) {
      if (other > from && other < to) cost += COST.cross;
    }
    return cost;
  };
}

type Field = ReturnType<typeof makeField>;

/** Semua cara keluar dari keempat sisi kartu. */
function exitsOf(
  { card, box }: End,
  lanes: number[],
  costOf: Field,
): Exit[] {
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const reach = box.height / 2 - 8;
  const sides = SHIFTS.filter((shift) => Math.abs(shift) <= reach).flatMap(
    (shift) =>
      lanes.flatMap((lane) =>
        [
          { x: box.x, out: card.x - lane },
          { x: box.x + box.width, out: card.x + card.width + lane },
        ].map(({ x, out }): Exit => {
          const y = middle.y + shift;
          const edge = { x, y };
          const turn = { x: out, y };
          return { edge, turn, cost: costOf(segment(edge, turn)) };
        }),
      ),
  );
  // Tengah kartu dipakai garis komando dan tombol jumlah orangnya.
  const ends = [-1, 1].flatMap((side) =>
    [0.24, 0.38].flatMap((part) =>
      [box.y, box.y + box.height].map((y): Exit => {
        const edge = { x: middle.x + side * part * box.width, y };
        return { edge, turn: edge, cost: 0 };
      }),
    ),
  );
  return [...sides, ...ends];
}

/** Titik yang sama atau segaris dibuang. */
function tidy(points: Point[]) {
  const kept: Point[] = [];
  for (const point of points) {
    const last = kept.at(-1);
    if (last && last.x === point.x && last.y === point.y) continue;
    const before = kept.at(-2);
    if (
      last &&
      before &&
      ((before.x === last.x && last.x === point.x) ||
        (before.y === last.y && last.y === point.y))
    ) {
      kept.pop();
    }
    kept.push(point);
  }
  return kept;
}

/**
 * Garis siku dengan denda paling kecil: keluar dari kartu, menyusuri jarak
 * antar kartu, mendatar di satu jalur, lalu masuk ke kartu tujuan.
 */
function findRoute(from: End, to: End, lanes: number[], costOf: Field) {
  const measure = (exit: Exit) => {
    const { edge, turn } = exit;
    const isSide = edge.x !== turn.x;
    /** Biaya sampai ke jalur mendatar di ketinggian `y`. */
    const reach = (y: number) => {
      const bends = y === turn.y ? 0 : isSide ? 2 : 1;
      const rise = costOf(segment(turn, { x: turn.x, y }));
      return exit.cost + bends * COST.bend + rise;
    };
    const costs = lanes.map(reach);
    return { edge, turn, isSide, reach, costs, least: Math.min(exit.cost, ...costs) };
  };
  const byLeast = (a: { least: number }, b: { least: number }) =>
    a.least - b.least;
  const starts = exitsOf(from, LANES, costOf).map(measure).sort(byLeast);
  const ends = exitsOf(to, ARROW_LANES, costOf).map(measure).sort(byLeast);
  let best = { cost: Infinity, points: [] as Point[] };
  for (const start of starts) {
    for (const end of ends) {
      const across = Math.abs(start.turn.x - end.turn.x);
      if (start.least + end.least + across >= best.cost) continue;
      const attempt = (y: number, rest: number) => {
        if (rest + across >= best.cost) return;
        const a = { x: start.turn.x, y };
        const b = { x: end.turn.x, y };
        const cost = rest + costOf(segment(a, b));
        if (cost >= best.cost) return;
        best = {
          cost,
          points: [start.edge, start.turn, a, b, end.turn, end.edge],
        };
      };
      // Jalur setinggi kartunya sendiri lebih dulu, karena beloknya paling sedikit.
      for (const { isSide, turn } of [start, end]) {
        if (isSide) attempt(turn.y, start.reach(turn.y) + end.reach(turn.y));
      }
      lanes.forEach((y, index) =>
        attempt(y, start.costs[index] + end.costs[index]),
      );
    }
  }
  return tidy(best.points);
}

/** Bagian terpanjang, tempat tulisan urusannya. Mendatar lebih dulu. */
function labelPart(points: Point[]): [Point, Point] {
  const parts = points
    .slice(1)
    .map((point, index): [Point, Point] => [points[index], point]);
  const score = ([a, b]: [Point, Point]) =>
    Math.abs(b.x - a.x) * 3 + Math.abs(b.y - a.y);
  return parts.reduce((best, part) => (score(part) > score(best) ? part : best));
}

/** Garis koordinasi lurus di pohon, lewat sela-sela kartu. */
export function layoutTreeLines(
  coordinations: OrgCoordination[],
  { cards, nodes }: ReturnType<typeof buildOrgTree>,
  { placed, branches, stems }: ReturnType<typeof layoutOrgTree>,
): CoordinationLine[] {
  if (coordinations.length === 0) return [];
  const shown = new Map(placed.map((item) => [item.node.key, item]));
  const placeLabel = labelPlacer();
  const lanes = placed
    .flatMap(({ y, height }) =>
      LANES.flatMap((lane) => [y - lane, y + height + lane]),
    )
    .sort((a, b) => a - b)
    .reduce<number[]>((kept, y) => {
      // Jalur yang hampir sama tinggi tidak perlu dicoba dua kali.
      if (y - (kept.at(-1) ?? -Infinity) > 3) kept.push(y);
      return kept;
    }, []);
  // Tombol jumlah orang menggantung di bawah kartu yang punya cabang.
  const toggles = placed
    .filter(({ node }) => node.children.length > 0 && node.kind !== "board")
    .map(
      ({ x, y, width, height }): Box => ({
        x: x + width / 2 - 30,
        y: y + height - 8,
        width: 60,
        height: 30,
      }),
    );
  /** Garis komando, lalu garis koordinasi yang sudah mendapat jalur. */
  const drawn = branches.flatMap(({ points }) => segmentsOf(points));

  function find(end: OrgEnd): End | undefined {
    const own =
      end.type === "person" ? cards.get(end.id) : nodes.get(`divisi-${end.id}`);
    // Kartu di cabang yang tertutup diwakili kartu yang masih terlihat.
    let node = own ?? null;
    while (node && !shown.has(node.key)) node = node.parent;
    const card = node && shown.get(node.key);
    if (!node || !card) return undefined;
    let box: Box = card;
    if (end.type === "person" && node === own) {
      box =
        node.kind === "division"
          ? headSeat(card)
          : (boardSeats(card).get(end.id) ?? card);
    }
    return { card, box, key: node === own ? `${end.type}-${end.id}` : node.key };
  }

  return coordinations.flatMap((coordination) => {
    const from = find(coordination.from);
    const to = find(coordination.to);
    if (!from || !to || from.key === to.key) return [];
    const walls: Wall[] = [
      ...toggles,
      ...stems.map((stem) => ({ ...stem, cost: COST.stem })),
      ...placed.flatMap((item) =>
        [from, to].some(({ card, box }) => card === item && box !== card)
          ? partsOf(item)
          : [item],
      ),
    ];
    const points = findRoute(from, to, lanes, makeField(walls, drawn));
    drawn.push(...segmentsOf(points));
    const [a, b] = labelPart(points);
    return [
      {
        coordination,
        path: pointsPath(points),
        label: placeLabel(coordination.note, (t) => ({
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
        })),
      },
    ];
  });
}
