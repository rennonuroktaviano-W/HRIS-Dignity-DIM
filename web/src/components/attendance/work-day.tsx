import { Icon } from "@/components/ui/icon";
import { clock } from "@/utils/format";
import {
  arrivalLabel,
  duration,
  minutesToClock,
  type Punctuality,
} from "@/utils/punctuality";

/** Ruang kosong di kiri dan kanan garis waktu, dalam menit. */
const MARGIN = 45;

type Day = {
  status: "present" | "late";
  checkIn: string | null;
  checkOut: string | null;
  punctuality: Punctuality;
};

/** Ringkasan satu hari: terlambat atau tidak, lengkap dengan garis waktunya. */
export function WorkDay({ status, checkIn, checkOut, punctuality }: Day) {
  const { start, end, late, leftEarly, worked } = punctuality;
  const isLate = status === "late";
  const facts: [string, string, string?][] = [
    [
      "Masuk",
      checkIn ? clock(checkIn) : "-",
      isLate
        ? `lewat ${duration(Math.max(1, late ?? 1))}`
        : late !== null && late < 0
          ? `${duration(-late)} lebih awal`
          : "pas jam masuk",
    ],
    [
      "Pulang",
      checkOut ? clock(checkOut) : "-",
      !checkOut
        ? "belum absen pulang"
        : leftEarly > 0
          ? `${duration(leftEarly)} lebih cepat`
          : "sesuai jadwal",
    ],
    [
      "Lama kerja",
      worked === null ? "-" : duration(worked),
      `jadwal ${duration(end - start)}`,
    ],
  ];
  return (
    <section
      className={`grid gap-6 rounded-[28px] p-5 sm:p-6 ${isLate ? "bg-warning-soft" : "bg-highlight-soft"}`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <span
          className={`grid size-15 shrink-0 animate-pop place-items-center rounded-[20px] ${
            isLate ? "bg-warning text-white" : "bg-deep text-highlight"
          }`}
        >
          <Icon name={isLate ? "clock" : "check"} size={30} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[28px] leading-9 font-bold">
            {arrivalLabel(status, late)}
          </h2>
          <p className="text-[15px]">
            Jam kerja {minutesToClock(start)} sampai {minutesToClock(end)}
          </p>
        </div>
      </div>
      <Timeline
        checkIn={checkIn}
        checkOut={checkOut}
        punctuality={punctuality}
        isLate={isLate}
      />
      <dl className="grid gap-2.5 sm:grid-cols-3">
        {facts.map(([label, value, note]) => (
          <div key={label} className="rounded-[20px] bg-surface px-4 py-3">
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd>
              <b className="block font-display text-[22px] leading-7">
                {value}
              </b>
              <span className="text-[13px] text-muted">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Timeline({
  punctuality: { start, end, late, worked },
  isLate,
}: Omit<Day, "status"> & { isLate: boolean }) {
  if (late === null) return null;
  const arrived = start + late;
  const left = worked === null ? null : arrived + worked;
  const first = Math.min(start, arrived) - MARGIN;
  const last = Math.max(end, left ?? end) + MARGIN;
  const at = (minutes: number) => ((minutes - first) / (last - first)) * 100;
  const span = (from: number, to: number) => ({
    left: `${at(from)}%`,
    width: `${at(to) - at(from)}%`,
  });
  return (
    <div aria-hidden="true" className="relative h-17">
      <div className="absolute inset-x-0 top-4 h-5 rounded-full bg-surface" />
      {isLate && (
        <div
          style={span(start, arrived)}
          className="absolute top-4 h-5 bg-warning/35"
        />
      )}
      {left !== null && (
        <div
          style={span(arrived, left)}
          className="absolute top-4 h-5 animate-fill rounded-full bg-primary"
        />
      )}
      {[start, end].map((minutes) => (
        <div
          key={minutes}
          style={{ left: `${at(minutes)}%` }}
          className="absolute top-1 h-11 border-l-2 border-dashed border-content/45"
        >
          <span className="absolute top-full -translate-x-1/2 pt-0.5 text-[13px] font-semibold">
            {minutesToClock(minutes)}
          </span>
        </div>
      ))}
      {[arrived, left].map(
        (minutes, index) =>
          minutes !== null && (
            <span
              key={index}
              style={{ left: `${at(minutes)}%` }}
              className={`absolute top-3 size-7 -translate-x-1/2 rounded-full border-4 border-surface ${
                index === 0 && isLate ? "bg-warning" : "bg-deep"
              }`}
            />
          ),
      )}
    </div>
  );
}
