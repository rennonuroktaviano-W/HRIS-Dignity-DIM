import { memo } from "react";
import { CompanyLogo } from "@/components/company/company-logo";
import { Icon } from "@/components/ui/icon";
import type { PlacedNode } from "@/utils/org-tree";
import { Avatar } from "./avatar";

const cardStyle =
  "flex size-full items-center gap-3 rounded-[22px] px-3.5 text-left";

const UNITS = {
  department: {
    label: "Departemen",
    icon: "building",
    style: "border-2 border-brand-sky bg-brand text-white hover:bg-brand-dark",
  },
  division: {
    label: "Divisi",
    icon: "tree",
    style: "bg-brand-sky hover:bg-[#9ad7fd]",
  },
} as const;

export const TreeNode = memo(function TreeNode({
  item,
  company,
  isCollapsed,
  isSelected,
  levelDelay,
  onOpen,
  onToggle,
  onFocus,
}: {
  item: PlacedNode;
  company: { name: string; logo: string | null };
  isCollapsed: boolean;
  isSelected: boolean;
  levelDelay: number | null;
  onOpen: (item: PlacedNode) => void;
  onToggle: (key: string) => void;
  onFocus: (item: PlacedNode) => void;
}) {
  const { node, x, y, width, height, depth } = item;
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
    >
      {node.kind === "company" ? (
        <div className="flex size-full items-center gap-3.5 rounded-[28px] bg-linear-to-br from-[#ffc45c] to-brand-orange p-3.5">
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
      ) : node.kind === "loose" ? (
        <div className="grid size-full place-content-center rounded-[22px] border-2 border-dashed border-brand-sky bg-brand-navy text-center text-white">
          <b className="text-sm">Belum masuk divisi</b>
          <span className="text-xs text-[#c6d4ef]">{node.size} orang</span>
        </div>
      ) : (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => onOpen(item)}
          onFocus={(event) =>
            event.currentTarget.matches(":focus-visible") && onFocus(item)
          }
          className={`${cardStyle} ${
            node.kind === "person"
              ? "bg-white hover:bg-pale"
              : UNITS[node.kind].style
          } ${isSelected || (node.kind === "person" && node.isHead) ? "ring-4 ring-brand-orange" : ""}`}
        >
          {node.kind === "person" ? (
            <>
              <Avatar id={node.person.id} name={node.person.name} />
              <span className="min-w-0">
                <b className="line-clamp-2 text-sm leading-[17px]">
                  {node.person.name}
                </b>
                <span className="block truncate text-xs text-muted">
                  {node.person.position}
                </span>
              </span>
              {node.isHead && (
                <span className="absolute -top-3 left-4 rounded-full bg-brand-orange px-2.5 text-xs leading-5 font-bold">
                  Head divisi
                </span>
              )}
            </>
          ) : (
            <>
              <Icon name={UNITS[node.kind].icon} size={26} />
              <span className="min-w-0">
                <span className="block text-xs">
                  {UNITS[node.kind].label}
                  {node.children.length === 0 && ", masih kosong"}
                </span>
                <b className="line-clamp-2 text-[15px] leading-[18px]">
                  {node.kind === "department"
                    ? node.department.name
                    : node.division.name}
                </b>
              </span>
            </>
          )}
        </button>
      )}
      {node.children.length > 0 && node.kind !== "company" && (
        <button
          type="button"
          onClick={() => onToggle(node.key)}
          aria-expanded={!isCollapsed}
          aria-label={`${isCollapsed ? "Buka" : "Tutup"} cabang ${labelOf(node)}, ${node.size} orang`}
          className="absolute -bottom-5 left-1/2 h-7 min-w-12 -translate-x-1/2 rounded-full border-2 border-brand-navy bg-brand-orange px-2.5 text-[13px] font-bold text-brand-navy hover:bg-[#ffc45c]"
        >
          {isCollapsed ? `+${node.size}` : node.size}
        </button>
      )}
    </li>
  );
});

function labelOf(node: PlacedNode["node"]) {
  if (node.kind === "person") return node.person.name;
  if (node.kind === "department") return node.department.name;
  if (node.kind === "division") return node.division.name;
  return "Belum masuk divisi";
}
