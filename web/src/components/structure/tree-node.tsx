import { memo, type ReactNode } from "react";
import { CompanyLogo } from "@/components/company/company-logo";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Icon } from "@/components/ui/icon";
import type { OrgPerson } from "@/types/structure";
import { BOARD, type OrgNode, type PlacedNode } from "@/utils/org-tree";

type Company = { name: string; logo: string | null };
type Open = (person?: OrgPerson) => void;

export const TreeNode = memo(function TreeNode({
  item,
  company,
  isCollapsed,
  selected,
  levelDelay,
  onOpen,
  onToggle,
  onFocus,
}: {
  item: PlacedNode;
  company: Company;
  isCollapsed: boolean;
  /** Orang yang panelnya terbuka, kalau ada di jalur kartu ini. */
  selected: number | null;
  levelDelay: number | null;
  onOpen: (item: PlacedNode, person?: OrgPerson) => void;
  onToggle: (key: string) => void;
  onFocus: (item: PlacedNode) => void;
}) {
  const { node, x, y, width, height, depth } = item;
  const open: Open = (person) => onOpen(item, person);
  return (
    <li
      style={{
        width,
        height,
        left: x,
        top: y,
        animation:
          levelDelay === null
            ? undefined
            : `appear 0.3s ease-out ${depth * levelDelay + 0.1}s both`,
      }}
      className="absolute"
      onFocus={(event) =>
        event.target.matches(":focus-visible") && onFocus(item)
      }
    >
      {node.kind === "board" && (
        <Board
          node={node}
          company={company}
          selected={selected}
          onOpen={open}
        />
      )}
      {node.kind === "loose" && (
        <div className="grid size-full place-content-center rounded-[22px] border-2 border-dashed border-primary bg-canvas text-center">
          <b className="text-sm">Belum masuk divisi</b>
          <span className="text-xs text-muted">{node.size} orang</span>
        </div>
      )}
      {node.kind === "division" && (
        <Division node={node} selected={selected} onOpen={open} />
      )}
      {node.kind === "department" && (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => open()}
          className={`flex size-full items-center gap-3 ${leaf} border-2 border-primary bg-tint px-3.5 text-left hover:bg-line`}
        >
          <Icon name="building" size={26} />
          <span className="min-w-0">
            <span className="block text-xs">
              Departemen{node.children.length === 0 && ", masih kosong"}
            </span>
            <b className="line-clamp-2 text-[15px] leading-[18px]">
              {node.department.name}
            </b>
          </span>
        </button>
      )}
      {node.kind === "person" && (
        <Seat
          person={node.person}
          isSelected={node.person.id === selected}
          onOpen={open}
          className={`size-full border border-line ${leaf}`}
        />
      )}
      {node.children.length > 0 && node.kind !== "board" && (
        <button
          type="button"
          onClick={() => onToggle(node.key)}
          aria-expanded={!isCollapsed}
          aria-label={`${isCollapsed ? "Buka" : "Tutup"} cabang ${labelOf(node)}, ${node.size} orang`}
          className="absolute -bottom-5 left-1/2 h-7 min-w-12 -translate-x-1/2 rounded-full border-2 border-canvas bg-primary px-2.5 text-[13px] font-bold text-white hover:bg-deep"
        >
          {isCollapsed ? `+${node.size}` : node.size}
        </button>
      )}
    </li>
  );
});

/** Sudut kartu yang berbentuk daun. */
const leaf = "rounded-[24px_8px_24px_8px]";

/** Puncak pohon. CEO di baris atas, Direktur di bawahnya. */
function Board({
  node,
  company,
  selected,
  onOpen,
}: {
  node: Extract<OrgNode, { kind: "board" }>;
  company: Company;
  selected: number | null;
  onOpen: Open;
}) {
  const { ceos, directors } = node;
  const row = (people: OrgPerson[]) => (
    <Row>
      {people.map((person) => (
        <li key={person.id} style={BOARD.seat}>
          <Seat
            person={person}
            isSelected={person.id === selected}
            onOpen={onOpen}
            className={`size-full ${leaf}`}
          />
        </li>
      ))}
    </Row>
  );
  return (
    <div
      style={{ padding: BOARD.padding }}
      className="size-full rounded-[40px_14px_40px_14px] bg-highlight text-content"
    >
      <div
        style={{ height: BOARD.header }}
        className="flex items-start justify-center gap-3"
      >
        <CompanyLogo
          src={company.logo}
          name={company.name}
          className="size-13 rounded-2xl"
        />
        <div className="min-w-0">
          <p className="font-bold">Board of Directors (BOD)</p>
          <p className="truncate text-sm">
            {company.name}, {node.size} karyawan
          </p>
        </div>
      </div>
      {ceos.length > 0 && row(ceos)}
      {ceos.length > 0 && directors.length > 0 && (
        <div
          aria-hidden="true"
          style={{ height: BOARD.link }}
          className="mx-auto w-1 bg-primary"
        />
      )}
      {directors.length > 0 && row(directors)}
      {ceos.length + directors.length === 0 && (
        <p
          style={{ height: BOARD.seat.height }}
          className="grid place-items-center rounded-[18px] border-2 border-dashed border-content px-4 text-center text-sm font-semibold"
        >
          Belum ada CEO atau Direktur. Atur tingkatnya di tombol Jabatan.
        </p>
      )}
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <ul style={{ gap: BOARD.gap }} className="flex flex-wrap justify-center">
      {children}
    </ul>
  );
}

function Division({
  node,
  selected,
  onOpen,
}: {
  node: Extract<OrgNode, { kind: "division" }>;
  selected: number | null;
  onOpen: Open;
}) {
  const { division, head } = node;
  return (
    <div className="flex size-full flex-col rounded-[28px_10px_28px_10px] bg-deep p-1.5 text-white">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => onOpen()}
        className="flex min-h-0 flex-1 items-center gap-2.5 rounded-[16px] px-2.5 text-left hover:bg-deep-light"
      >
        <span className="text-highlight">
          <Icon name="tree" size={24} />
        </span>
        <span className="min-w-0">
          <span className="block text-xs">
            Divisi{node.size === 0 && ", masih kosong"}
          </span>
          <b className="line-clamp-2 leading-[18px]">{division.name}</b>
        </span>
      </button>
      {head ? (
        <Seat
          person={head}
          note="Head divisi"
          isSelected={head.id === selected}
          onOpen={onOpen}
          className={`h-15 ${leaf}`}
        />
      ) : (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => onOpen()}
          className="h-15 rounded-[24px_8px_24px_8px] border-2 border-dashed border-on-deep text-sm font-semibold hover:bg-deep-light"
        >
          Pilih head divisi
        </button>
      )}
    </div>
  );
}

function Seat({
  person,
  note,
  isSelected,
  onOpen,
  className,
}: {
  person: OrgPerson;
  /** Pengganti nama jabatan. */
  note?: string;
  isSelected: boolean;
  onOpen: Open;
  className: string;
}) {
  return (
    <button
      type="button"
      data-person={person.id}
      aria-haspopup="dialog"
      onClick={() => onOpen(person)}
      className={`flex items-center gap-2.5 bg-surface px-3 text-left text-content hover:bg-highlight-soft ${className} ${isSelected ? "ring-4 ring-primary" : ""}`}
    >
      <PersonAvatar name={person.name} picture={person.picture} />
      <span className="min-w-0">
        <b className="line-clamp-2 text-sm leading-[17px]">{person.name}</b>
        <span className="block truncate text-xs text-muted">
          {note ?? person.position}
        </span>
      </span>
    </button>
  );
}

function labelOf(node: OrgNode) {
  if (node.kind === "department") return node.department.name;
  if (node.kind === "division") return node.division.name;
  return "Belum masuk divisi";
}
