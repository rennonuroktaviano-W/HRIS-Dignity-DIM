import { CompanyLogo } from "@/components/company/company-logo";
import type { PlacedNode } from "@/utils/org-tree";
import { Avatar } from "./avatar";

export function TreeNode({
  item,
  company,
  isCollapsed,
  isDimmed,
  isSelected,
  levelDelay,
  onSelect,
  onToggle,
  onHover,
  onFocus,
}: {
  item: PlacedNode;
  company: { name: string; logo: string | null };
  isCollapsed: boolean;
  isDimmed: boolean;
  isSelected: boolean;
  levelDelay: number;
  onSelect: () => void;
  onToggle: () => void;
  onHover: (isOver: boolean) => void;
  onFocus: () => void;
}) {
  const { node, x, y, width, height, depth } = item;
  const { person } = node;
  const label =
    person?.name ?? (node.kind === "company" ? company.name : "Belum terhubung");
  return (
    <li
      style={{ width, height, transform: `translate(${x}px, ${y}px)` }}
      className={`absolute top-0 left-0 transition duration-500 ${isDimmed ? "opacity-35" : ""}`}
    >
      <div
        className="relative size-full"
        style={{
          animation: `bud 0.55s cubic-bezier(0.2, 1.4, 0.4, 1) ${depth * levelDelay + 0.35}s both`,
        }}
        onPointerEnter={(event) =>
          event.pointerType === "mouse" && onHover(true)
        }
        onPointerLeave={() => onHover(false)}
      >
        {person ? (
          <button
            type="button"
            onClick={onSelect}
            onFocus={(event) =>
              event.currentTarget.matches(":focus-visible") && onFocus()
            }
            aria-haspopup="dialog"
            className={`flex size-full items-center gap-3 rounded-[22px] bg-white px-3.5 text-left shadow-[0_10px_30px_rgb(0_10_40/0.45)] transition hover:-translate-y-1 hover:shadow-[0_14px_40px_rgb(112_199_252/0.5)] ${isSelected ? "ring-4 ring-brand-orange" : ""}`}
          >
            <Avatar id={person.id} name={person.name} />
            <span className="min-w-0">
              <b className="line-clamp-2 text-sm leading-[17px]">
                {person.name}
              </b>
              <span className="block truncate text-xs text-muted">
                {person.position}
              </span>
            </span>
          </button>
        ) : node.kind === "company" ? (
          <div className="flex size-full items-center gap-3.5 rounded-[28px] bg-linear-to-br from-[#ffc45c] to-brand-orange p-3.5 shadow-[0_0_70px_rgb(254_172_37/0.55)]">
            <CompanyLogo
              src={company.logo}
              name={company.name}
              className="size-19 rounded-[20px]"
            />
            <div className="min-w-0">
              <p className="line-clamp-2 leading-[21px] font-bold">
                {company.name}
              </p>
              <p className="text-sm">{node.size} karyawan</p>
            </div>
          </div>
        ) : (
          <div className="grid size-full place-content-center rounded-[22px] border-2 border-dashed border-brand-sky/70 bg-brand-navy/80 text-center text-white">
            <b className="text-sm">Belum terhubung</b>
            <span className="text-xs text-[#c6d4ef]">
              {node.size} orang belum punya atasan
            </span>
          </div>
        )}
        {node.children.length > 0 && node.kind !== "company" && (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!isCollapsed}
            aria-label={`${isCollapsed ? "Buka" : "Tutup"} cabang ${label}, ${node.size} orang`}
            className="absolute -bottom-4 left-1/2 h-8 min-w-12 -translate-x-1/2 rounded-full border-2 border-brand-navy bg-brand-orange px-2.5 text-[13px] font-bold transition hover:scale-110"
          >
            {isCollapsed ? `+${node.size}` : node.size}
          </button>
        )}
      </div>
    </li>
  );
}
