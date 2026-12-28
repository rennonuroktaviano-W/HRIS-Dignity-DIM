import { memo } from "react";
import { CompanyLogo } from "@/components/company/company-logo";
import { Icon } from "@/components/ui/icon";
import { PersonAvatar } from "@/components/ui/person-avatar";
import type { OrgPerson } from "@/types/structure";
import { signTop, type Building } from "@/utils/org-city";
import { boardSummary } from "@/utils/org-tree";
import type { Company, OrgUnit } from "./view";

const plate =
  "flex items-center gap-1 rounded-[22px] p-1.5 whitespace-nowrap shadow-[0_10px_24px_-10px_rgb(16_36_30/0.4)]";

/** Papan nama di atas atap. */
export const CitySign = memo(function CitySign({
  building,
  company,
  delay,
  onSelect,
  onOpenUnit,
}: {
  building: Building;
  company: Company;
  delay: number | null;
  onSelect: (person: OrgPerson) => void;
  onOpenUnit: (unit: OrgUnit) => void;
}) {
  const { node, x } = building;
  return (
    <div
      style={{
        left: x,
        top: signTop(building),
        animation:
          delay === null ? undefined : `appear 0.3s ease-out ${delay}s both`,
      }}
      className="absolute w-max -translate-x-1/2 -translate-y-full"
    >
      {node.kind === "board" && (
        <div className={`${plate} gap-2.5 bg-deep pr-5 text-white`}>
          <CompanyLogo
            src={company.logo}
            name={company.name}
            className="size-12 rounded-2xl"
          />
          <span>
            <b className="block max-w-56 truncate">{company.name}</b>
            <span className="block text-[13px] text-on-deep">
              {boardSummary(node)}
            </span>
          </span>
        </div>
      )}
      {node.kind === "loose" && (
        <div className={`${plate} bg-surface px-5`}>
          <span>
            <b className="block text-[15px]">Belum masuk divisi</b>
            <span className="block text-[13px] text-muted">
              {node.size} orang
            </span>
          </span>
        </div>
      )}
      {node.kind === "division" && (
        <div className={`${plate} bg-surface`}>
          {node.head ? (
            <button
              type="button"
              data-person={node.head.id}
              aria-haspopup="dialog"
              aria-label={`${node.head.name}, head divisi`}
              onClick={() => node.head && onSelect(node.head)}
              className="rounded-full transition-transform hover:scale-108"
            >
              <PersonAvatar
                name={node.head.name}
                picture={node.head.picture}
                className="size-11 rounded-full"
              />
            </button>
          ) : (
            <span className="grid size-11 place-items-center rounded-full border-2 border-dashed border-line text-muted">
              <Icon name="user" size={20} />
            </span>
          )}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() =>
              onOpenUnit({ type: "division", id: node.division.id })
            }
            className="rounded-[16px] py-0.5 pr-4 pl-2 text-left hover:bg-tint"
          >
            <b className="block max-w-48 truncate text-[15px]">
              {node.division.name}
            </b>
            <span className="block text-[13px] text-muted">
              {node.head ? `${node.size} orang` : "Pilih head divisi"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
});
