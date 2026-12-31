import { useCallback, useMemo, useState } from "react";
import { usePanZoom } from "@/hooks/use-pan-zoom";
import type { OrgPerson } from "@/types/structure";
import { layoutOrgTree, pathToRoot, type PlacedNode } from "@/utils/org-tree";
import { layoutTreeLines } from "@/utils/org-tree-lines";
import { ForestBackdrop } from "./backdrop-forest";
import { CoordinationLines } from "./coordination-lines";
import { StructureStage } from "./structure-stage";
import { TreeBranches } from "./tree-branches";
import { TreeNode } from "./tree-node";
import { MAX_ANIMATED, type StructureViewProps } from "./view";

const LEVEL_DELAY = 0.12;

export function OrgTree({
  data,
  tree,
  company,
  coordinations,
  selected,
  panel,
  isFresh,
  onTouch,
  onSelect,
  onOpenUnit,
}: StructureViewProps) {
  const { root, cards } = tree;
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const layout = useMemo(
    () => layoutOrgTree(root, collapsed),
    [root, collapsed],
  );
  const { placed, branches, bounds } = layout;
  const lines = useMemo(
    () => layoutTreeLines(coordinations, tree, layout),
    [coordinations, tree, layout],
  );
  const panZoom = usePanZoom(bounds);
  const { centerOn } = panZoom;
  const path = useMemo(
    () => pathToRoot(cards.get(selected?.id ?? 0)),
    [cards, selected],
  );
  const levelDelay =
    isFresh && placed.length <= MAX_ANIMATED ? LEVEL_DELAY : null;

  const center = useCallback(
    (item: PlacedNode, hasPanel: boolean) =>
      centerOn(item.x + item.width / 2, item.y + item.height / 2, hasPanel),
    [centerOn],
  );

  const open = useCallback(
    (item: PlacedNode, person?: OrgPerson) => {
      const { node } = item;
      if (person) {
        onSelect(person);
        center(item, true);
      } else if (node.kind === "department") {
        onOpenUnit({ type: "department", id: node.department.id });
      } else if (node.kind === "division") {
        onOpenUnit({ type: "division", id: node.division.id });
      }
    },
    [center, onSelect, onOpenUnit],
  );

  const toggle = useCallback(
    (key: string) => {
      onTouch();
      setCollapsed((old) => {
        const next = new Set(old);
        if (!next.delete(key)) next.add(key);
        return next;
      });
    },
    [onTouch],
  );

  const focus = useCallback(
    (item: PlacedNode) => center(item, false),
    [center],
  );

  function find(person: OrgPerson) {
    const card = cards.get(person.id);
    // Cabang di atasnya dibuka dulu, supaya orangnya terlihat.
    const above = pathToRoot(card);
    const next = new Set([...collapsed].filter((item) => !above.has(item)));
    setCollapsed(next);
    const item = layoutOrgTree(root, next).placed.find(
      ({ node }) => node === card,
    );
    if (item) open(item, person);
  }

  return (
    <StructureStage
      label="Pohon struktur perusahaan"
      backdrop={<ForestBackdrop />}
      panZoom={panZoom}
      people={data.people}
      onFind={find}
      panel={panel}
    >
      <TreeBranches
        branches={branches}
        crown={placed[0]}
        path={path}
        levelDelay={levelDelay}
      />
      <ul>
        {placed.map((item) => (
          <TreeNode
            key={item.node.key}
            item={item}
            company={company}
            isCollapsed={collapsed.has(item.node.key)}
            selected={path.has(item.node.key) ? (selected?.id ?? null) : null}
            levelDelay={levelDelay}
            onOpen={open}
            onToggle={toggle}
            onFocus={focus}
          />
        ))}
      </ul>
      <CoordinationLines
        lines={lines}
        data={data}
        selected={selected}
        hasNotes
      />
    </StructureStage>
  );
}
