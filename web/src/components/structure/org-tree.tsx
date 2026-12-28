"use client";

import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import { usePanZoom } from "@/hooks/use-pan-zoom";
import type { OrgData, OrgPerson } from "@/types/structure";
import {
  buildOrgTree,
  layoutOrgTree,
  pathToRoot,
  type PlacedNode,
} from "@/utils/org-tree";
import { DepartmentDialog } from "./department-dialog";
import { DivisionDialog } from "./division-dialog";
import { PersonPanel } from "./person-panel";
import { PositionsDialog } from "./positions-dialog";
import { TreeBranches } from "./tree-branches";
import { TreeNode } from "./tree-node";
import { TreeSearch } from "./tree-search";

/** Pohon yang lebih besar langsung tampil tanpa animasi tumbuh. */
const MAX_ANIMATED = 80;
const LEVEL_DELAY = 0.12;

const toolStyle =
  "grid h-11 min-w-11 place-items-center rounded-xl px-3 text-sm font-bold hover:bg-pale";

type OpenDialog =
  | { type: "department"; id?: number; divisionId?: number }
  | { type: "division"; id?: number }
  | { type: "positions" };

export function OrgTree({
  data,
  company,
}: {
  data: OrgData;
  company: { name: string; logo: string | null };
}) {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  // Nomor karyawan yang panelnya terbuka.
  const [selected, setSelected] = useState<number | null>(null);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  // Pohon hanya tumbuh saat halaman dibuka, bukan setiap ada perubahan.
  const [isTouched, setIsTouched] = useState(false);
  const { root, cards } = useMemo(() => buildOrgTree(data), [data]);
  const { placed, branches, bounds } = useMemo(
    () => layoutOrgTree(root, collapsed),
    [root, collapsed],
  );
  const { stage, layer, handlers, fitAll, zoomBy, centerOn } =
    usePanZoom(bounds);
  const path = useMemo(
    () => pathToRoot(cards.get(selected ?? 0)),
    [cards, selected],
  );
  const active = data.people.find(({ id }) => id === selected);
  const levelDelay =
    isTouched || placed.length > MAX_ANIMATED ? null : LEVEL_DELAY;

  const center = useCallback(
    (item: PlacedNode, hasPanel: boolean) =>
      centerOn(item.x + item.width / 2, item.y + item.height / 2, hasPanel),
    [centerOn],
  );

  const open = useCallback(
    (item: PlacedNode, person?: OrgPerson) => {
      const { node } = item;
      setIsTouched(true);
      if (person) {
        setSelected(person.id);
        center(item, true);
      } else if (node.kind === "department") {
        setDialog({ type: "department", id: node.department.id });
      } else if (node.kind === "division") {
        setDialog({ type: "division", id: node.division.id });
      }
    },
    [center],
  );

  const toggle = useCallback((key: string) => {
    setIsTouched(true);
    setCollapsed((old) => {
      const next = new Set(old);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }, []);

  const focus = useCallback(
    (item: PlacedNode) => center(item, false),
    [center],
  );

  function openDialog(next: OpenDialog) {
    setIsTouched(true);
    setDialog(next);
  }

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

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.current?.requestFullscreen();
    } catch {
      // Browser menolak layar penuh. Pohonnya tetap bisa dipakai.
    }
  }

  const close = () => setDialog(null);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => openDialog({ type: "division" })}
          className={buttons.primary}
        >
          <Icon name="plus" size={20} />
          Divisi
        </button>
        <button
          type="button"
          onClick={() => openDialog({ type: "department" })}
          className={buttons.primary}
        >
          <Icon name="plus" size={20} />
          Departemen
        </button>
        <button
          type="button"
          onClick={() => openDialog({ type: "positions" })}
          className={buttons.primary}
        >
          <Icon name="plus" size={20} />
          Jabatan
        </button>
      </div>
      <section
        ref={stage}
        aria-label="Pohon struktur perusahaan"
        {...handlers}
        // Browser menggulir bidang ini saat kartu di luar layar mendapat fokus.
        onScroll={(event) => event.currentTarget.scrollTo(0, 0)}
        className="relative h-[calc(100dvh-250px)] min-h-[520px] cursor-grab touch-none overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_50%_-10%,#0f5bd0_0%,#062f7d_38%,#001c4f_72%,#00102f_100%)] select-none active:cursor-grabbing"
      >
        <div
          ref={layer}
          className="invisible absolute top-0 left-0 origin-top-left"
        >
          <TreeBranches
            branches={branches}
            crown={placed[0]}
            height={bounds.height}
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
                selected={path.has(item.node.key) ? selected : null}
                levelDelay={levelDelay}
                onOpen={open}
                onToggle={toggle}
                onFocus={focus}
              />
            ))}
          </ul>
        </div>
        <TreeSearch people={data.people} onPick={find} />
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
        {active && (
          <PersonPanel
            key={selected}
            person={active}
            isHead={data.divisions.some(({ headId }) => headId === active.id)}
            data={data}
            onClose={() => setSelected(null)}
          />
        )}
      </section>
      {dialog?.type === "department" && (
        <DepartmentDialog
          // Formulir baru saat dibuka dari dalam divisi.
          key={dialog.id ?? "baru"}
          department={data.departments.find(({ id }) => id === dialog.id)}
          divisionId={dialog.divisionId}
          data={data}
          onClose={close}
        />
      )}
      {dialog?.type === "division" && (
        <DivisionDialog
          division={data.divisions.find(({ id }) => id === dialog.id)}
          data={data}
          onAddDepartment={() =>
            setDialog({ type: "department", divisionId: dialog.id })
          }
          onClose={close}
        />
      )}
      {dialog?.type === "positions" && (
        <PositionsDialog positions={data.positions} onClose={close} />
      )}
    </>
  );
}
