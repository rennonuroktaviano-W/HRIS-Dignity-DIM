import type {
  OrgData,
  OrgDepartment,
  OrgDivision,
  OrgPerson,
} from "@/types/structure";

export type OrgNode = {
  key: string;
  parent: OrgNode | null;
  children: OrgNode[];
  /** Jumlah orang di dalam dan di bawahnya. */
  size: number;
} & (
  /** Akar pohon. CEO selalu berada di atas Direktur. */
  | { kind: "board"; ceos: OrgPerson[]; directors: OrgPerson[] }
  /** Menampung yang belum masuk divisi. */
  | { kind: "loose" }
  | { kind: "division"; division: OrgDivision; head: OrgPerson | null }
  | { kind: "department"; department: OrgDepartment }
  | { kind: "person"; person: OrgPerson }
);

export type BoardNode = Extract<OrgNode, { kind: "board" }>;

type NodeContent = OrgNode extends infer Node
  ? Node extends OrgNode
    ? Omit<Node, "parent" | "children" | "size">
    : never
  : never;

/** BOD, divisi beserta head-nya, departemen, lalu anggotanya. */
export function buildOrgTree({ people, departments, divisions }: OrgData) {
  const nodes = new Map<string, OrgNode>();
  /** Kartu tempat setiap orang tampil. */
  const cards = new Map<number, OrgNode>();

  function add(parent: OrgNode | null, content: NodeContent): OrgNode {
    const node = { ...content, parent, children: [], size: 0 } as OrgNode;
    nodes.set(node.key, node);
    parent?.children.push(node);
    return node;
  }

  const byId = new Map(people.map((person) => [person.id, person]));
  const ceos = people.filter(({ boardLevel }) => boardLevel === 1);
  const directors = people.filter(({ boardLevel }) => boardLevel === 2);
  const root = add(null, { key: "company", kind: "board", ceos, directors });
  const loose = add(null, { key: "loose", kind: "loose" });

  const divisionNodes = new Map<number, OrgNode>();
  for (const division of divisions) {
    const head = byId.get(division.headId ?? 0) ?? null;
    const node = add(root, {
      key: `divisi-${division.id}`,
      kind: "division",
      division,
      head,
    });
    divisionNodes.set(division.id, node);
    if (head) cards.set(head.id, node);
  }
  // Direktur yang juga memimpin divisi tetap dicari di kotak BOD.
  for (const person of [...ceos, ...directors]) cards.set(person.id, root);

  const departmentNodes = new Map(
    departments.map((department) => [
      department.id,
      add(divisionNodes.get(department.divisionId ?? 0) ?? loose, {
        key: `departemen-${department.id}`,
        kind: "department",
        department,
      }),
    ]),
  );
  for (const person of people) {
    if (cards.has(person.id)) continue;
    const parent =
      departmentNodes.get(person.departmentId ?? 0) ??
      divisionNodes.get(person.divisionId ?? 0) ??
      loose;
    const node = add(parent, {
      key: `orang-${person.id}`,
      kind: "person",
      person,
    });
    cards.set(person.id, node);
  }
  if (loose.children.length > 0) {
    loose.parent = root;
    root.children.push(loose);
  } else {
    nodes.delete(loose.key);
  }

  const count = (node: OrgNode): number => {
    const own =
      node.kind === "person" ||
      (node.kind === "division" && node.head && !node.head.boardLevel)
        ? 1
        : 0;
    node.size = node.children.reduce((sum, child) => sum + count(child), own);
    return node.size;
  };
  count(root);
  root.size = people.length;
  return { root: root as BoardNode, nodes, cards };
}

/** Ringkasan isi BOD, misalnya "CEO dan 2 direktur". */
export function boardSummary({ ceos, directors }: BoardNode) {
  const parts = [
    ceos.length > 0 && (ceos.length === 1 ? "CEO" : `${ceos.length} CEO`),
    directors.length > 0 && `${directors.length} direktur`,
  ].filter(Boolean);
  return parts.join(" dan ") || "Belum ada CEO atau Direktur";
}

/** Kunci simpul ini dan semua atasannya sampai perusahaan. */
export function pathToRoot(node: OrgNode | undefined): Set<string> {
  const keys = new Set<string>();
  for (let item: OrgNode | null = node ?? null; item; item = item.parent) {
    keys.add(item.key);
  }
  return keys;
}

const CARD = { width: 208, height: 78 };
const DIVISION = { width: 244, height: 138 };

/** Ukuran bagian di dalam kotak BOD. */
export const BOARD = {
  padding: 18,
  header: 64,
  seat: { width: 196, height: 66 },
  gap: 10,
  /** Jarak antara CEO dan Direktur, dilewati garis penghubung. */
  link: 30,
  perRow: 4,
};

function sizeOf(node: OrgNode) {
  if (node.kind === "division") return DIVISION;
  if (node.kind !== "board") return CARD;
  const { padding, header, seat, gap, link, perRow } = BOARD;
  const rows = (total: number) => Math.ceil(total / perRow);
  const tall = (total: number) => rows(total) * (seat.height + gap) - gap;
  const { ceos, directors } = node;
  const columns = Math.min(perRow, Math.max(2, ceos.length, directors.length));
  const people =
    ceos.length + directors.length === 0
      ? seat.height
      : (ceos.length && tall(ceos.length)) +
        (ceos.length && directors.length && link) +
        (directors.length && tall(directors.length));
  return {
    width: columns * (seat.width + gap) - gap + padding * 2,
    height: header + people + padding * 2,
  };
}
const GAP_X = 28;
const GAP_Y = 104;
const ROW = 98;
/** Jarak antara daun kiri dan kanan di satu ranting. */
const STEM_GAP = 72;
const STEM_MAX = 10;

export type PlacedNode = {
  node: OrgNode;
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
};

export type Branch = {
  id: string;
  path: string;
  width: number;
  depth: number;
  /** Simpul yang dilewati cabang ini. */
  keys: string[];
  isLoose: boolean;
  /** Letak daun hiasan di ujung cabang. */
  leaf: { x: number; y: number; side: 1 | -1 } | null;
};

type Block =
  | { type: "branch"; node: OrgNode; width: number }
  | { type: "stem"; leaves: OrgNode[]; width: number };

/** Menghitung letak kartu dan bentuk cabang dari atas ke bawah. */
export function layoutOrgTree(root: OrgNode, collapsed: ReadonlySet<string>) {
  const placed: PlacedNode[] = [];
  const branches: Branch[] = [];

  const isOpen = (node: OrgNode) =>
    node.children.length > 0 && !collapsed.has(node.key);

  function blocksOf(node: OrgNode): Block[] {
    if (!isOpen(node)) return [];
    const leaves = node.children.filter((child) => child.children.length === 0);
    const blocks = node.children
      .filter((child) => child.children.length > 0)
      .map((child): Block => ({
        type: "branch",
        node: child,
        width: widthOf(child),
      }));
    if (leaves.length < 3 && node.kind !== "loose") {
      return [
        ...blocks,
        ...leaves.map((leaf): Block => ({
          type: "branch",
          node: leaf,
          width: CARD.width,
        })),
      ];
    }
    const stems = Math.ceil(leaves.length / STEM_MAX);
    const perStem = Math.ceil(leaves.length / stems);
    for (let index = 0; index < leaves.length; index += perStem) {
      blocks.push({
        type: "stem",
        leaves: leaves.slice(index, index + perStem),
        width: CARD.width * 2 + STEM_GAP,
      });
    }
    return blocks;
  }

  const total = (blocks: Block[]) =>
    blocks.reduce((sum, block) => sum + block.width + GAP_X, -GAP_X);

  function widthOf(node: OrgNode): number {
    return Math.max(sizeOf(node).width, total(blocksOf(node)));
  }

  const thickness = (size: number) => 4 + Math.min(20, Math.sqrt(size) * 3.6);

  function place(node: OrgNode, center: number, y: number, depth: number) {
    const { width, height } = sizeOf(node);
    placed.push({ node, x: center - width / 2, y, width, height, depth });
    const blocks = blocksOf(node);
    const bottom = y + height;
    const childY = bottom + GAP_Y;
    const curve = (x: number, end: number) =>
      `M${center} ${bottom}C${center} ${bottom + GAP_Y * 0.62} ${x} ${bottom + GAP_Y * 0.38} ${x} ${end}`;
    let left = center - total(blocks) / 2;
    for (const block of blocks) {
      const x = left + block.width / 2;
      left += block.width + GAP_X;
      if (block.type === "branch") {
        branches.push({
          id: block.node.key,
          path: curve(x, childY),
          width: thickness(block.node.size),
          depth,
          keys: [block.node.key],
          isLoose: block.node.kind === "loose",
          leaf: { x, y: childY - 20, side: x < center ? -1 : 1 },
        });
        place(block.node, x, childY, depth + 1);
        continue;
      }
      const isLoose = node.kind === "loose";
      const rowY = (index: number) =>
        childY + Math.floor(index / 2) * ROW + CARD.height / 2;
      branches.push({
        id: `stem-${block.leaves[0].key}`,
        path: `${curve(x, childY)}L${x} ${rowY(block.leaves.length - 1) - 30}`,
        width: thickness(block.leaves.length),
        depth,
        keys: block.leaves.map(({ key }) => key),
        isLoose,
        leaf: null,
      });
      block.leaves.forEach((leaf, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const twigY = rowY(index);
        const twigX = x + (side * STEM_GAP) / 2;
        branches.push({
          id: leaf.key,
          path: `M${x} ${twigY - 30}Q${x} ${twigY} ${twigX} ${twigY}`,
          width: 5,
          depth: depth + 0.6 + Math.floor(index / 2) * 0.25,
          keys: [leaf.key],
          isLoose,
          leaf: { x: x + side * 14, y: twigY - 9, side },
        });
        placed.push({
          node: leaf,
          x: side < 0 ? twigX - CARD.width : twigX,
          y: twigY - CARD.height / 2,
          ...CARD,
          depth: depth + 1 + Math.floor(index / 2) * 0.25,
        });
      });
    }
  }

  place(root, 0, 0, 0);
  const left = Math.min(...placed.map(({ x }) => x));
  const right = Math.max(...placed.map(({ x, width }) => x + width));
  const height = Math.max(...placed.map((item) => item.y + item.height));
  return { placed, branches, bounds: { left, width: right - left, height } };
}
