"use client";

import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import type { OrgCoordination, OrgData, OrgEnd, OrgPerson } from "@/types/structure";
import { buildOrgTree } from "@/utils/org-tree";
import { STRUCTURE_COOKIE, type StructureMode } from "@/utils/structure-mode";
import { CoordinationDialog } from "./coordination-dialog";
import { CoordinationLegend } from "./coordination-legend";
import { CoordinationList } from "./coordination-list";
import { DepartmentDialog } from "./department-dialog";
import { DivisionDialog } from "./division-dialog";
import { ModeSwitch } from "./mode-switch";
import { OrgCity } from "./org-city";
import { OrgOrbit } from "./org-orbit";
import { OrgTree } from "./org-tree";
import { PersonPanel } from "./person-panel";
import { PositionsDialog } from "./positions-dialog";
import type { Company } from "./view";

type OpenDialog =
  | { type: "department"; id?: number; divisionId?: number }
  | { type: "division"; id?: number }
  | { type: "positions" }
  | { type: "coordination"; from?: OrgEnd };

const VIEWS = { pohon: OrgTree, kota: OrgCity, orbit: OrgOrbit };
const NO_LINES: OrgCoordination[] = [];
const YEAR = 60 * 60 * 24 * 365;

function rememberMode(mode: StructureMode) {
  document.cookie = `${STRUCTURE_COOKIE}=${mode}; path=/struktur; max-age=${YEAR}; samesite=lax`;
}

export function OrgStructure({
  data,
  company,
  initialMode,
}: {
  data: OrgData;
  company: Company;
  initialMode: StructureMode;
}) {
  const [mode, setMode] = useState(initialMode);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hasLines, setHasLines] = useState(true);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [isFresh, setIsFresh] = useState(true);
  const tree = useMemo(() => buildOrgTree(data), [data]);
  const selected = data.people.find(({ id }) => id === selectedId);
  const View = VIEWS[mode];

  // Tetap sama di setiap render, supaya kartu yang tidak berubah dilewati.
  const touch = useCallback(() => setIsFresh(false), []);
  const openDialog = useCallback((next: OpenDialog) => {
    setIsFresh(false);
    setDialog(next);
  }, []);
  const select = useCallback((person: OrgPerson) => {
    setIsFresh(false);
    setSelectedId(person.id);
  }, []);

  function changeMode(next: StructureMode) {
    if (next === mode) return;
    rememberMode(next);
    setSelectedId(null);
    setIsFresh(true);
    setMode(next);
  }

  const close = () => setDialog(null);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ModeSwitch value={mode} onChange={changeMode} />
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
            className={buttons.soft}
          >
            <Icon name="plus" size={20} />
            Departemen
          </button>
          <button
            type="button"
            onClick={() => openDialog({ type: "positions" })}
            className={buttons.soft}
          >
            <Icon name="plus" size={20} />
            Jabatan
          </button>
          <button
            type="button"
            onClick={() => openDialog({ type: "coordination" })}
            className={buttons.soft}
          >
            <Icon name="plus" size={20} />
            Garis koordinasi
          </button>
        </div>
      </div>
      {data.coordinations.length > 0 && (
        <CoordinationLegend
          hasCommand={mode === "pohon"}
          isShown={hasLines}
          onChange={setHasLines}
        />
      )}
      <View
        data={data}
        tree={tree}
        company={company}
        coordinations={hasLines ? data.coordinations : NO_LINES}
        selected={selected}
        isFresh={isFresh}
        onTouch={touch}
        onSelect={select}
        onOpenUnit={openDialog}
        panel={
          selected && (
            <PersonPanel
              key={selected.id}
              person={selected}
              isHead={data.divisions.some(
                ({ headId }) => headId === selected.id,
              )}
              data={data}
              onClose={() => setSelectedId(null)}
            >
              <CoordinationList
                end={{ type: "person", id: selected.id }}
                data={data}
                onAdd={(from) => openDialog({ type: "coordination", from })}
              />
            </PersonPanel>
          )
        }
      />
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
        >
          {dialog.id !== undefined && (
            <CoordinationList
              end={{ type: "division", id: dialog.id }}
              data={data}
              onAdd={(from) => setDialog({ type: "coordination", from })}
            />
          )}
        </DivisionDialog>
      )}
      {dialog?.type === "positions" && (
        <PositionsDialog positions={data.positions} onClose={close} />
      )}
      {dialog?.type === "coordination" && (
        <CoordinationDialog from={dialog.from} data={data} onClose={close} />
      )}
    </>
  );
}
