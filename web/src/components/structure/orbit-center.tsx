import { CompanyLogo } from "@/components/company/company-logo";
import { PersonAvatar } from "@/components/ui/person-avatar";
import type { OrgPerson } from "@/types/structure";
import { boardSummary, type BoardNode } from "@/utils/org-tree";
import type { Company } from "./view";

/** Pusat orbit: CEO, lalu Direktur di bawahnya. */
export function OrbitCenter({
  board,
  company,
  radius,
  selected,
  isAnimated,
  onSelect,
}: {
  board: BoardNode;
  company: Company;
  radius: number;
  selected: number | null;
  isAnimated: boolean;
  onSelect: (person: OrgPerson) => void;
}) {
  const [leader, ...others] = [...board.ceos, ...board.directors];
  const face = (person: OrgPerson, className: string) => (
    <button
      key={person.id}
      type="button"
      data-person={person.id}
      aria-haspopup="dialog"
      aria-label={`${person.name}, ${person.position}`}
      title={`${person.name}, ${person.position}`}
      onClick={() => onSelect(person)}
      className={`rounded-full transition-transform hover:scale-108 ${
        person.id === selected ? "outline-4 outline-primary" : ""
      }`}
    >
      <PersonAvatar
        name={person.name}
        picture={person.picture}
        className={`${className} rounded-full`}
      />
    </button>
  );
  return (
    <div
      style={{
        width: radius * 2,
        height: radius * 2,
        left: -radius,
        top: -radius,
      }}
      className={`absolute flex flex-col items-center justify-center gap-2 rounded-full bg-highlight px-8 text-center ${
        isAnimated ? "animate-pop" : ""
      }`}
    >
      {leader ? (
        <>
          {face(leader, others.length > 4 ? "size-13" : "size-17")}
          <div className="max-w-full">
            <b className="line-clamp-2 leading-5">{leader.name}</b>
            <span className="block truncate text-[13px]">
              {leader.position}
            </span>
          </div>
          {others.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5">
              {others.map((person) =>
                face(person, others.length > 4 ? "size-8" : "size-11"),
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <CompanyLogo
            src={company.logo}
            name={company.name}
            className="size-15 rounded-[20px]"
          />
          <b className="line-clamp-2 leading-5">{company.name}</b>
          <span className="text-[13px]">{boardSummary(board)}</span>
        </>
      )}
    </div>
  );
}
