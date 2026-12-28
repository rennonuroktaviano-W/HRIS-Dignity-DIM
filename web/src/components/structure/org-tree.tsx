"use client";

import { useMemo, useState } from "react";
import { usePanZoom } from "@/hooks/use-pan-zoom";
import {
  buildOrgTree,
  layoutOrgTree,
  pathToRoot,
  personKey,
  type OrgPerson,
} from "@/utils/org-tree";
import { PersonPanel } from "./person-panel";
import { TreeBranches } from "./tree-branches";
import { TreeNode } from "./tree-node";
import { TreeSearch } from "./tree-search";

const FIREFLIES = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  top: `${(index * 53 + 29) % 100}%`,
  size: 3 + (index % 3) * 2,
  color: index % 3 === 0 ? "#feac25" : "#70c7fc",
  animation: `drift ${7 + (index % 5) * 2}s ease-in-out ${-(index % 7)}s infinite alternate`,
}));

const toolStyle =
  "grid h-11 min-w-11 place-items-center rounded-xl px-3 text-sm font-bold transition hover:bg-pale";

export function OrgTree({
  people,
  company,
}: {
  people: OrgPerson[];
  company: { name: string; logo: string | null };
}) {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [hovered, setHovered] = useState("");
  const [selected, setSelected] = useState("");
  // Pertumbuhan pelan hanya sekali. Setelah itu perubahan langsung terlihat.
  const [firstPeople] = useState(people);
  const [isTouched, setIsTouched] = useState(false);
  const levelDelay = isTouched || people !== firstPeople ? 0.06 : 0.4;
  const { root, loose, nodes } = useMemo(() => buildOrgTree(people), [people]);
  const { placed, branches, bounds } = useMemo(
    () => layoutOrgTree(root, collapsed),
    [root, collapsed],
  );
  const { stage, view, isSmooth, handlers, fitAll, zoomBy, centerOn } =
    usePanZoom(bounds);
  const path = useMemo(
    () => pathToRoot(nodes.get(hovered || selected)),
    [nodes, hovered, selected],
  );
  const active = nodes.get(selected);

  function toggle(key: string) {
    const next = new Set(collapsed);
    if (!next.delete(key)) next.add(key);
    setCollapsed(next);
    setIsTouched(true);
    setHovered("");
  }

  function show(person: OrgPerson) {
    const key = personKey(person.id);
    // Cabang di atasnya dibuka dulu, supaya orangnya terlihat.
    const above = pathToRoot(nodes.get(key));
    const next = new Set([...collapsed].filter((item) => !above.has(item)));
    setCollapsed(next);
    setIsTouched(true);
    setSelected(key);
    center(key, true, layoutOrgTree(root, next).placed);
  }

  function center(key: string, hasPanel: boolean, items = placed) {
    const item = items.find(({ node }) => node.key === key);
    if (!item) return;
    centerOn(item.x + item.width / 2, item.y + item.height / 2, hasPanel);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.current?.requestFullscreen();
    } catch {
      // Browser menolak layar penuh. Pohonnya tetap bisa dipakai.
    }
  }

  return (
    <section
      ref={stage}
      aria-label="Pohon struktur perusahaan"
      {...handlers}
      // Browser menggulir bidang ini saat kartu di luar layar mendapat fokus.
      onScroll={(event) => event.currentTarget.scrollTo(0, 0)}
      className="relative h-[calc(100dvh-190px)] min-h-[540px] cursor-grab touch-none overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_50%_-10%,#0f5bd0_0%,#062f7d_38%,#001c4f_72%,#00102f_100%)] select-none active:cursor-grabbing"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {FIREFLIES.map(({ size, color, ...style }, index) => (
          <span
            key={index}
            style={{
              ...style,
              width: size,
              height: size,
              background: color,
              boxShadow: `0 0 ${size * 4}px ${color}`,
            }}
            className="absolute rounded-full opacity-50"
          />
        ))}
      </div>
      {view && (
        <div
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
          className={`absolute top-0 left-0 origin-top-left ${isSmooth ? "transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]" : ""}`}
        >
          <TreeBranches branches={branches} bounds={bounds} path={path} levelDelay={levelDelay} />
          <ul>
            {placed.map((item) => {
              const { key } = item.node;
              return (
                <TreeNode
                  key={key}
                  item={item}
                  company={company}
                  isCollapsed={collapsed.has(key)}
                  isDimmed={path.size > 0 && !path.has(key)}
                  isSelected={key === selected}
                  levelDelay={levelDelay}
                  onSelect={() => {
                    setSelected(key);
                    center(key, true);
                  }}
                  onToggle={() => toggle(key)}
                  onHover={(isOver) => setHovered(isOver ? key : "")}
                  onFocus={() => center(key, selected !== "")}
                />
              );
            })}
          </ul>
        </div>
      )}
      <TreeSearch people={people} onPick={show} />
      <div
        data-fixed
        className="absolute bottom-3 left-3 flex cursor-default gap-1 rounded-2xl bg-white p-1"
      >
        <button
          type="button"
          aria-label="Perkecil"
          onClick={() => zoomBy(1 / 1.35)}
          className={toolStyle}
        >
          −
        </button>
        <button
          type="button"
          aria-label="Perbesar"
          onClick={() => zoomBy(1.35)}
          className={toolStyle}
        >
          +
        </button>
        <button type="button" onClick={fitAll} className={toolStyle}>
          Lihat semua
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          className={`${toolStyle} hidden sm:grid`}
        >
          Layar penuh
        </button>
      </div>
      {active?.person && (
        <PersonPanel
          key={selected}
          person={active.person}
          node={active}
          nodes={nodes}
          people={people}
          loose={loose.children.map(({ person }) => person!)}
          onClose={() => setSelected("")}
        />
      )}
    </section>
  );
}
