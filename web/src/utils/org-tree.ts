export type OrgPerson = {
  id: number;
  name: string;
  position: string;
  division: string;
  managerId: number | null;
};

export type OrgNode = {
  key: string;
  /** `loose` menampung karyawan yang belum terhubung ke siapa pun. */
  kind: "company" | "loose" | "person";
  person?: OrgPerson;
  parent: OrgNode | null;
  children: OrgNode[];
  /** Jumlah orang di bawahnya, langsung maupun tidak. */
  size: number;
};

export const personKey = (id: number) => `p${id}`;

/** Menyusun pohon dari kolom atasan. Atasan yang berputar tetap aman. */
export function buildOrgTree(people: OrgPerson[]) {
  const nodes = new Map<string, OrgNode>();
  const teams = new Map<number, OrgPerson[]>();
  const ids = new Set(people.map(({ id }) => id));
  for (const person of people) {
    if (person.managerId === null || !ids.has(person.managerId)) continue;
    teams.set(person.managerId, [
      ...(teams.get(person.managerId) ?? []),
      person,
    ]);
  }
  const visited = new Set<number>();

  function grow(person: OrgPerson, parent: OrgNode): OrgNode {
    visited.add(person.id);
    const node: OrgNode = {
      key: personKey(person.id),
      kind: "person",
      person,
      parent,
      children: [],
      size: 0,
    };
    nodes.set(node.key, node);
    for (const member of teams.get(person.id) ?? []) {
      if (visited.has(member.id)) continue;
      const child = grow(member, node);
      node.children.push(child);
      node.size += child.size + 1;
    }
    return node;
  }

  const root: OrgNode = {
    key: "company",
    kind: "company",
    parent: null,
    children: [],
    size: people.length,
  };
  const loose: OrgNode = {
    key: "loose",
    kind: "loose",
    parent: root,
    children: [],
    size: 0,
  };
  nodes.set(root.key, root).set(loose.key, loose);

  const tops = people.filter(
    ({ managerId }) => managerId === null || !ids.has(managerId),
  );
  for (const person of tops) {
    if (teams.has(person.id)) root.children.push(grow(person, root));
    else loose.children.push(grow(person, loose));
  }
  for (const person of people) {
    if (!visited.has(person.id)) root.children.push(grow(person, root));
  }
  loose.size = loose.children.length;
  if (loose.size > 0) root.children.push(loose);
  return { root, loose, nodes };
}

/** Kunci simpul ini dan semua atasannya sampai perusahaan. */
export function pathToRoot(node: OrgNode | undefined): Set<string> {
  const keys = new Set<string>();
  for (let item: OrgNode | null = node ?? null; item; item = item.parent) {
    keys.add(item.key);
  }
  return keys;
}

const SIZES = {
  company: { width: 280, height: 108 },
  loose: { width: 220, height: 68 },
  person: { width: 208, height: 78 },
};
const CARD = SIZES.person;
const GAP_X = 28;
const GAP_Y = 104;
const ROW = 96;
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
    return Math.max(SIZES[node.kind].width, total(blocksOf(node)));
  }

  const thickness = (size: number) => 4 + Math.min(20, Math.sqrt(size) * 3.6);

  function place(node: OrgNode, center: number, y: number, depth: number) {
    const { width, height } = SIZES[node.kind];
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
