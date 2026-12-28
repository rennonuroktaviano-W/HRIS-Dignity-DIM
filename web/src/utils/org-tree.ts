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
  /** Jumlah orang di bawahnya, langsung maupun tidak. */
  size: number;
} & (
  | { kind: "company" }
  /** Menampung karyawan yang belum masuk divisi. */
  | { kind: "loose" }
  | { kind: "department"; department: OrgDepartment }
  | { kind: "division"; division: OrgDivision }
  | { kind: "person"; person: OrgPerson; isHead: boolean }
);

type NodeContent = OrgNode extends infer Node
  ? Node extends OrgNode
    ? Omit<Node, "parent" | "children" | "size">
    : never
  : never;

export const personKey = (id: number) => `p${id}`;

/**
 * Perusahaan, departemen, divisi, head divisi, lalu anggotanya. Atasan di divisi
 * yang sama membentuk tim kecil. Atasan yang berputar tetap aman.
 */
export function buildOrgTree({ people, departments, divisions }: OrgData) {
  const nodes = new Map<string, OrgNode>();

  function add(parent: OrgNode | null, content: NodeContent): OrgNode {
    const node = { ...content, parent, children: [], size: 0 } as OrgNode;
    nodes.set(node.key, node);
    parent?.children.push(node);
    return node;
  }

  /** Menaruh satu kelompok. `placeFor` memilih induk orang teratasnya. */
  function addPeople(
    group: OrgPerson[],
    placeFor: (person: OrgPerson) => OrgNode,
    head?: OrgPerson,
  ) {
    const ids = new Set(group.map(({ id }) => id));
    const teams = new Map<number, OrgPerson[]>();
    const tops: OrgPerson[] = [];
    for (const person of group) {
      if (person === head) continue;
      if (person.managerId === null || !ids.has(person.managerId)) {
        tops.push(person);
        continue;
      }
      const team = teams.get(person.managerId);
      if (team) team.push(person);
      else teams.set(person.managerId, [person]);
    }
    const grow = (person: OrgPerson, parent: OrgNode): OrgNode => {
      const node = add(parent, {
        key: personKey(person.id),
        kind: "person",
        person,
        isHead: person === head,
      });
      for (const member of teams.get(person.id) ?? []) {
        if (!nodes.has(personKey(member.id))) grow(member, node);
      }
      return node;
    };
    const headNode = head && grow(head, placeFor(head));
    // Yang tersisa setelah `tops` hanya orang dengan atasan yang berputar.
    for (const person of [...tops, ...group]) {
      if (nodes.has(personKey(person.id))) continue;
      grow(person, headNode ?? placeFor(person));
    }
  }

  const root = add(null, { key: "company", kind: "company" });
  const loose = add(null, { key: "loose", kind: "loose" });
  const members = new Map<number | null, OrgPerson[]>();
  for (const person of people) {
    const group = members.get(person.divisionId);
    if (group) group.push(person);
    else members.set(person.divisionId, [person]);
  }

  // Pimpinan di atas semua divisi langsung berada di bawah perusahaan.
  const leaders = new Set(people.map(({ managerId }) => managerId));
  addPeople(members.get(null) ?? [], ({ id }) =>
    leaders.has(id) ? root : loose,
  );
  const departmentNodes = new Map(
    departments.map((department) => [
      department.id,
      add(root, {
        key: `departemen-${department.id}`,
        kind: "department",
        department,
      }),
    ]),
  );
  for (const division of divisions) {
    const node = add(departmentNodes.get(division.departmentId ?? 0) ?? root, {
      key: `divisi-${division.id}`,
      kind: "division",
      division,
    });
    const group = members.get(division.id) ?? [];
    addPeople(
      group,
      () => node,
      group.find(({ id }) => id === division.headId),
    );
  }
  if (loose.children.length > 0) {
    loose.parent = root;
    root.children.push(loose);
  } else {
    nodes.delete(loose.key);
  }

  const count = (node: OrgNode): number =>
    (node.size = node.children.reduce(
      (sum, child) => sum + count(child) + (child.kind === "person" ? 1 : 0),
      0,
    ));
  count(root);
  return { root, nodes };
}

/** Kunci simpul ini dan semua atasannya sampai perusahaan. */
export function pathToRoot(node: OrgNode | undefined): Set<string> {
  const keys = new Set<string>();
  for (let item: OrgNode | null = node ?? null; item; item = item.parent) {
    keys.add(item.key);
  }
  return keys;
}

const COMPANY = { width: 280, height: 108 };
const CARD = { width: 208, height: 78 };
const sizeOf = (node: OrgNode) => (node.kind === "company" ? COMPANY : CARD);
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
