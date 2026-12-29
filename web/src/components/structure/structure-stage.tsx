import type { ReactNode } from "react";
import type { usePanZoom } from "@/hooks/use-pan-zoom";
import type { OrgPerson } from "@/types/structure";
import { TreeSearch } from "./tree-search";

const toolStyle =
  "grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-bold hover:bg-tint";

/** Bidang yang bisa digeser dan diperbesar, beserta pencarian dan panelnya. */
export function StructureStage({
  label,
  backdrop,
  panZoom: { stage, layer, handlers, fitAll, zoomBy },
  people,
  onFind,
  panel,
  children,
}: {
  label: string;
  /** Latar yang diam saat strukturnya digeser. */
  backdrop: ReactNode;
  panZoom: ReturnType<typeof usePanZoom>;
  people: OrgPerson[];
  onFind: (person: OrgPerson) => void;
  panel: ReactNode;
  children: ReactNode;
}) {
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.current?.requestFullscreen();
    } catch {
      // Browser menolak layar penuh. Strukturnya tetap bisa dipakai.
    }
  }

  return (
    <section
      ref={stage}
      aria-label={label}
      {...handlers}
      // Browser menggulir bidang ini saat kartu di luar layar mendapat fokus.
      onScroll={(event) => event.currentTarget.scrollTo(0, 0)}
      className="relative h-[calc(100dvh-250px)] min-h-[520px] cursor-grab touch-none overflow-hidden rounded-[32px] panel select-none active:cursor-grabbing"
    >
      {backdrop}
      <div
        ref={layer}
        className="invisible absolute top-0 left-0 origin-top-left"
      >
        {children}
      </div>
      <TreeSearch people={people} onPick={onFind} />
      <div
        data-fixed
        className="absolute bottom-3 left-3 flex cursor-default gap-1 floating rounded-full p-1"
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
      {panel}
    </section>
  );
}
