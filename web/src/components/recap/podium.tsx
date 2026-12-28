import Link from "@/components/ui/link";
import { PersonAvatar } from "@/components/ui/person-avatar";
import type { RecapStats } from "@/lib/server/admin/recap-stats";
import { duration } from "@/utils/punctuality";
import { ChartPanel } from "./chart-parts";
import { arrivalText } from "./labels";

type Person = RecapStats["diligent"][number];

/** Urutan di layar: juara dua, satu, lalu tiga. */
const STEPS = [
  { rank: 2, height: "h-24", tone: "bg-tint" },
  { rank: 1, height: "h-34", tone: "bg-highlight" },
  { rank: 3, height: "h-17", tone: "bg-tint" },
];
const MAX_SHOWN = 8;

/** Karyawan dengan hari tepat waktu terbanyak. */
export function Podium({
  people,
  href,
}: {
  people: Person[];
  href: (id: number) => string;
}) {
  return (
    <ChartPanel
      title="Paling rajin"
      about="Hari tepat waktu terbanyak. Kalau sama, dilihat yang paling jarang tidak absen dan terlambat, lalu yang datang paling pagi."
    >
      {people.length === 0 && (
        <p className="py-8 text-center text-muted">
          Belum ada yang absen tepat waktu.
        </p>
      )}
      <ol className="grid grid-cols-3 items-end gap-2 sm:gap-3">
        {STEPS.map(({ rank, height, tone }) => {
          const person = people[rank - 1];
          return (
            <li key={rank} className="min-w-0">
              {person && (
                <Link
                  href={href(person.id)}
                  className="grid justify-items-center gap-2 text-center transition active:scale-[0.97]"
                >
                  <PersonAvatar
                    name={person.name}
                    picture={person.picture}
                    className={
                      rank === 1
                        ? "size-18 rounded-[24px]"
                        : "size-14 rounded-[20px]"
                    }
                  />
                  <span className="w-full min-w-0">
                    <b className="line-clamp-2 text-[15px] leading-5 wrap-break-word">
                      {person.name}
                    </b>
                  </span>
                  <span
                    style={{ animationDelay: `${(3 - rank) * 110}ms` }}
                    className={`grid w-full origin-bottom animate-build content-start rounded-t-[22px] pt-2.5 ${height} ${tone}`}
                  >
                    <b className="font-display text-[26px] leading-8">{rank}</b>
                    <span className="text-[13px]">{person.onTime} hari</span>
                  </span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <ol
        start={4}
        className="grid grid-cols-[minmax(0,1fr)] gap-1 empty:hidden"
      >
        {people.slice(3, MAX_SHOWN).map((person, index) => (
          <li key={person.id}>
            <Link
              href={href(person.id)}
              className="flex items-center gap-3 rounded-[18px] p-2 pr-3 transition hover:bg-tint"
            >
              <span className="w-5 text-center font-display font-bold text-muted">
                {index + 4}
              </span>
              <PersonAvatar name={person.name} picture={person.picture} />
              <span className="min-w-0 flex-1">
                <b className="block truncate text-[15px]">{person.name}</b>
                <span className="block text-[13px] text-muted">
                  Rata-rata datang {arrivalText(person.arrival)}
                </span>
              </span>
              <b className="text-[15px] whitespace-nowrap">
                {person.onTime} hari
              </b>
            </Link>
          </li>
        ))}
      </ol>
    </ChartPanel>
  );
}

/** Karyawan yang paling sering terlambat, supaya bisa diajak bicara. */
export function OftenLate({
  people,
  href,
}: {
  people: Person[];
  href: (id: number) => string;
}) {
  const most = people[0]?.late ?? 1;
  return (
    <ChartPanel
      title="Paling sering terlambat"
      about="Berapa kali, dan berapa lama kalau dijumlahkan"
    >
      {people.length === 0 && (
        <p className="py-8 text-center text-muted">
          Tidak ada yang terlambat. Keren!
        </p>
      )}
      <ol className="grid grid-cols-[minmax(0,1fr)] gap-1">
        {people.slice(0, MAX_SHOWN).map((person, index) => (
          <li key={person.id}>
            <Link
              href={href(person.id)}
              className="flex items-center gap-3 rounded-[18px] p-2 pr-3 transition hover:bg-tint"
            >
              <PersonAvatar name={person.name} picture={person.picture} />
              <span className="grid min-w-0 flex-1 gap-1.5">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <b className="truncate text-[15px]">{person.name}</b>
                  <span className="text-[13px] whitespace-nowrap">
                    <b>{person.late} kali</b>, {duration(person.lateMinutes)}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    width: `${(person.late / most) * 100}%`,
                    animationDelay: `${index * 60}ms`,
                  }}
                  className="block h-2 animate-fill rounded-full bg-chart-late"
                />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </ChartPanel>
  );
}
