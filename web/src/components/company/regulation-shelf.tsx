import { BrandPattern } from "@/components/ui/brand-pattern";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import type { Regulation } from "@/types/admin";
import { fileSize, longDate } from "@/utils/format";

const contents = ({ chapters, size }: Regulation) =>
  [
    chapters.length > 0 &&
      `${chapters.length} bab, ${chapters.flatMap(({ articles }) => articles).length} pasal`,
    size !== null && `PDF ${fileSize(size)}`,
  ]
    .filter(Boolean)
    .join(", ");

/** Peraturan sebagai buku di rak. */
export function RegulationShelf({
  regulations,
}: {
  regulations: Regulation[];
}) {
  return (
    <ul className="stagger grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
      <li>
        <Link
          href="/kantor/peraturan/tulis"
          className="grid h-full min-h-72 place-content-center justify-items-center gap-3 rounded-[24px] border-2 border-dashed border-line p-6 text-center transition hover:border-primary hover:bg-canvas active:scale-[0.97]"
        >
          <span className="grid size-15 place-items-center rounded-full bg-highlight">
            <Icon name="plus" size={28} />
          </span>
          <b>Tulis peraturan</b>
          <span className="text-[13px] text-muted">
            Per bab dan pasal, atau unggah PDF
          </span>
        </Link>
      </li>
      {regulations.map((regulation) => (
        <li key={regulation.id}>
          <Link
            href={`/kantor/peraturan/${regulation.id}`}
            className="relative flex h-full min-h-72 flex-col overflow-hidden rounded-l-lg rounded-r-[24px] bg-deep p-5 pl-9 text-white transition hover:-translate-y-1 active:scale-[0.97]"
          >
            {/* Punggung buku. */}
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-4 bg-deep-light"
            />
            <span className="relative -mt-5 -mr-5 mb-5 -ml-5 block h-16 overflow-hidden">
              <BrandPattern
                seed={regulation.id * 13 + 5}
                columns={8}
                rows={2}
              />
            </span>
            <span className="text-[13px] text-on-deep">
              {regulation.number ?? "Peraturan perusahaan"}
            </span>
            <b className="mt-1 font-display text-[22px] leading-7 font-bold wrap-break-word">
              {regulation.title}
            </b>
            <span className="mt-auto pt-6 text-[13px] leading-5 text-on-deep">
              {contents(regulation)}
              {regulation.effectiveOn && (
                <span className="block">
                  Berlaku {longDate(regulation.effectiveOn)}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
