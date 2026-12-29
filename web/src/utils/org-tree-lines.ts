import type { OrgCoordination, OrgEnd } from "@/types/structure";
import {
  curvePath,
  labelPlacer,
  onCurve,
  type CoordinationLine,
  type Point,
} from "./coordination";
import { BOARD, type buildOrgTree, type PlacedNode } from "./org-tree";

type Box = { x: number; y: number; width: number; height: number };
type Side = "left" | "right" | "top" | "bottom";

const SAMPLES = 24;
/** Jarak antar garis yang menempel di kartu yang sama. */
const STEP = 16;

/** Letak kursi seseorang di dalam kotak BOD. */
function boardSeat({ node, x, y, width }: PlacedNode, personId: number) {
  if (node.kind !== "board") return undefined;
  const { padding, header, seat, gap, link, perRow } = BOARD;
  let top = y + padding + header;
  for (const people of [node.ceos, node.directors]) {
    const index = people.findIndex(({ id }) => id === personId);
    if (index >= 0) {
      const row = Math.floor(index / perRow);
      const across = Math.min(perRow, people.length - row * perRow);
      const left = x + (width - across * (seat.width + gap) + gap) / 2;
      return {
        ...seat,
        x: left + (index % perRow) * (seat.width + gap),
        y: top + row * (seat.height + gap),
      };
    }
    const rows = Math.ceil(people.length / perRow);
    if (rows > 0) top += rows * (seat.height + gap) - gap + link;
  }
  return undefined;
}

/** Titik di tepi kartu, digeser supaya beberapa garis tidak bertumpuk. */
function anchor(box: Box, side: Side, order: number, lean: number): Point {
  const shift = Math.ceil(order / 2) * STEP * (order % 2 ? 1 : -1);
  if (side === "left" || side === "right") {
    const reach = box.height / 2 - 12;
    return {
      x: side === "left" ? box.x : box.x + box.width,
      y: box.y + box.height / 2 + Math.max(-reach, Math.min(reach, shift)),
    };
  }
  // Tengah kartu dipakai cabang dan tombol jumlah orangnya.
  const reach = box.width / 2 - 22;
  const at = lean * box.width * 0.28 + shift;
  return {
    x: box.x + box.width / 2 + Math.max(-reach, Math.min(reach, at)),
    y: side === "top" ? box.y : box.y + box.height,
  };
}

const PUSH: Record<Side, Point> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
};

/** Garis koordinasi di pohon, memilih jalan yang paling sedikit menabrak kartu. */
export function layoutTreeLines(
  coordinations: OrgCoordination[],
  { cards, nodes }: ReturnType<typeof buildOrgTree>,
  placed: PlacedNode[],
): CoordinationLine[] {
  const shown = new Map(placed.map((item) => [item.node.key, item]));
  const used = new Map<string, number>();
  const placeLabel = labelPlacer();
  const left = Math.min(...placed.map(({ x }) => x)) - 40;
  const right = Math.max(...placed.map(({ x, width }) => x + width)) + 40;

  function find(end: OrgEnd) {
    const own =
      end.type === "person" ? cards.get(end.id) : nodes.get(`divisi-${end.id}`);
    // Kartu di cabang yang tertutup diwakili kartu yang masih terlihat.
    let node = own ?? null;
    while (node && !shown.has(node.key)) node = node.parent;
    const card = node && shown.get(node.key);
    if (!node || !card) return undefined;
    let box: Box = card;
    if (end.type === "person" && node === own) {
      if (node.kind === "division") {
        // Kursi head di bagian bawah kartu divisi.
        box = {
          x: card.x + 6,
          y: card.y + card.height - 66,
          width: card.width - 12,
          height: 60,
        };
      } else {
        box = boardSeat(card, end.id) ?? card;
      }
    }
    return { card, box, key: node === own ? `${end.type}-${end.id}` : node.key };
  }

  return coordinations.flatMap((coordination) => {
    const from = find(coordination.from);
    const to = find(coordination.to);
    if (!from || !to || from.key === to.key) return [];
    const order = Math.max(used.get(from.key) ?? 0, used.get(to.key) ?? 0);
    used.set(from.key, (used.get(from.key) ?? 0) + 1);
    used.set(to.key, (used.get(to.key) ?? 0) + 1);

    const isRight = to.box.x + to.box.width / 2 > from.box.x + from.box.width / 2;
    const [facing, opposite]: Side[] = isRight
      ? ["right", "left"]
      : ["left", "right"];
    const lean = isRight ? 1 : -1;
    const others = placed.filter((item) => item !== from.card && item !== to.card);

    const routes = (
      [
        [facing, opposite],
        ["bottom", "bottom"],
        ["top", "top"],
        ["top", opposite],
        ["top", "bottom"],
        ["bottom", "top"],
        [facing, facing],
        [opposite, opposite],
      ] as [Side, Side][]
    ).map(([start, end], index) => {
      const a = anchor(from.box, start, order, lean);
      const b = anchor(to.box, end, order, -lean);
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      const bend =
        start === end
          ? Math.min(150, 64 + distance * 0.08) + order * STEP
          : Math.max(36, Math.min(160, distance / 2));
      // Di sisi yang sama, kedua ujungnya ditarik ke garis terluar yang sama.
      const pull = (point: Point, side: Side): Point => {
        const push = PUSH[side];
        const rim = (key: "x" | "y") =>
          start === end && push[key] !== 0
            ? push[key] * Math.max(push[key] * a[key], push[key] * b[key])
            : point[key];
        return {
          x: rim("x") + push.x * bend,
          y: rim("y") + push.y * bend,
        };
      };
      const curve = [a, pull(a, start), pull(b, end), b];
      let hits = 0;
      for (let step = 1; step < SAMPLES; step += 1) {
        const { x, y } = onCurve(curve, step / SAMPLES);
        // Garis yang keluar dari pohon tidak terlihat di tampilan awal.
        const isHit =
          x < left ||
          x > right ||
          others.some(
            (card) =>
              x > card.x - 4 &&
              x < card.x + card.width + 4 &&
              y > card.y - 4 &&
              y < card.y + card.height + 4,
          );
        if (isHit) hits += 1;
      }
      return { curve, cost: hits * 400 + distance + index };
    });
    const { curve } = routes.reduce((best, route) =>
      route.cost < best.cost ? route : best,
    );
    return [
      {
        coordination,
        path: curvePath(curve),
        label: placeLabel(coordination.note, (t) => onCurve(curve, t)),
      },
    ];
  });
}
