import { PersonAvatar } from "@/components/ui/person-avatar";
import { buttons } from "@/components/ui/styles";
import type { OrgPerson } from "@/types/structure";
import type { OrbitSector } from "@/utils/org-orbit";
import type { OrgUnit } from "./view";

const MAX_FACES = 4;

/** Ringkasan satu divisi: head, departemen, dan jalan untuk mengubahnya. */
export function DivisionPanel({
  sector: { node, departments },
  onSelect,
  onOpenUnit,
  onClose,
}: {
  sector: OrbitSector;
  onSelect: (person: OrgPerson) => void;
  onOpenUnit: (unit: OrgUnit) => void;
  onClose: () => void;
}) {
  const division = node.kind === "division" ? node.division : null;
  const head = node.kind === "division" ? node.head : null;
  const name = division?.name ?? "Belum masuk divisi";
  return (
    <aside
      data-fixed
      role="dialog"
      aria-label={name}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="animate-pop absolute inset-x-3 bottom-3 z-10 grid max-h-[60%] cursor-default gap-4 overflow-y-auto floating rounded-[26px] p-5 sm:inset-x-auto sm:top-3 sm:right-3 sm:bottom-auto sm:max-h-[calc(100%-24px)] sm:w-86"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl leading-7 font-bold wrap-break-word">
            {name}
          </h2>
          <p className="mt-1 text-sm text-muted">{node.size} orang</p>
        </div>
        <button
          type="button"
          // Pengguna keyboard langsung berada di panel ini.
          autoFocus
          onClick={onClose}
          className="h-11 rounded-xl px-3 text-sm font-semibold text-primary hover:bg-tint"
        >
          Tutup
        </button>
      </div>
      {head && (
        <button
          type="button"
          onClick={() => onSelect(head)}
          className="flex items-center gap-3 rounded-[20px] bg-highlight-soft p-3 text-left hover:brightness-97"
        >
          <PersonAvatar name={head.name} picture={head.picture} />
          <span className="min-w-0">
            <b className="block truncate text-[15px]">{head.name}</b>
            <span className="block text-[13px] text-muted">Head divisi</span>
          </span>
        </button>
      )}
      {departments.length > 0 && (
        <ul className="grid gap-2">
          {departments.map(({ key, name: title, unitId, people }) => {
            const content = (
              <>
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[15px]">{title}</b>
                  <span className="block text-[13px] text-muted">
                    {people.length} orang
                  </span>
                </span>
                <span className="flex">
                  {people.slice(0, MAX_FACES).map((person) => (
                    <PersonAvatar
                      key={person.id}
                      name={person.name}
                      picture={person.picture}
                      className="-ml-2 size-8 rounded-full ring-2 ring-white"
                    />
                  ))}
                </span>
              </>
            );
            const style =
              "flex w-full items-center gap-3 rounded-[20px] bg-canvas p-3 text-left";
            return (
              <li key={key}>
                {unitId ? (
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() =>
                      onOpenUnit({ type: "department", id: unitId })
                    }
                    className={`${style} hover:bg-tint`}
                  >
                    {content}
                  </button>
                ) : (
                  <div className={style}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {division && (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => onOpenUnit({ type: "division", id: division.id })}
          className={buttons.primary}
        >
          {head ? "Ubah divisi" : "Pilih head divisi"}
        </button>
      )}
    </aside>
  );
}
