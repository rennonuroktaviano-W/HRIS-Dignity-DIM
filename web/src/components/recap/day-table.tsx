import { REVIEW } from "@/components/reviews/labels";
import { heading } from "@/components/ui/styles";
import { Tag, type Tone } from "@/components/ui/tag";
import type { RecapDay } from "@/lib/server/admin/recap";
import { clock, longDate } from "@/utils/format";
import { duration } from "@/utils/punctuality";
import { dayLabel } from "./day-calendar";

const toneOf = ({ status }: RecapDay): Tone =>
  status === "present"
    ? "success"
    : status === "late"
      ? "warning"
      : status === "absent"
        ? "danger"
        : "info";

/** Catatan setiap hari, dari yang terbaru. */
export const DayTable = ({ days }: { days: RecapDay[] }) => (
  <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
    <h2 className={heading}>Catatan harian</h2>
    <div
      className="thin-scroll overflow-x-auto rounded-[24px] border border-line"
      tabIndex={0}
      role="region"
      aria-label="Catatan harian"
    >
      <table className="w-full min-w-[820px] text-left text-[15px]">
        <thead>
          <tr className="text-[13px] text-muted">
            {[
              "Tanggal",
              "Status",
              "Masuk",
              "Pulang",
              "Lama kerja",
              "Lokasi",
            ].map((label) => (
              <th
                key={label}
                scope="col"
                className="px-3 py-3 font-normal first:pl-5 last:pr-5"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.toReversed().map((day) => (
            <tr key={day.date} className="border-t border-line">
              <th
                scope="row"
                className="py-3 pr-3 pl-5 font-semibold whitespace-nowrap"
              >
                {longDate(day.date, true)}
              </th>
              <td className="px-3 py-3">
                <Tag tone={toneOf(day)}>{dayLabel(day)}</Tag>
              </td>
              <td className="px-3 py-3">
                {day.checkIn ? clock(day.checkIn) : "-"}
              </td>
              <td className="px-3 py-3">
                {day.checkOut ? clock(day.checkOut) : "-"}
                {day.leftEarly > 0 && (
                  <span className="block text-[13px] whitespace-nowrap text-muted">
                    {duration(day.leftEarly)} lebih cepat
                  </span>
                )}
              </td>
              <td className="px-3 py-3 whitespace-nowrap">
                {day.worked === null ? "-" : duration(day.worked)}
              </td>
              <td className="py-3 pr-5 pl-3">
                {day.place ?? "-"}
                {day.review && (
                  <span className="block text-[13px] text-muted">
                    Absen luar, {REVIEW[day.review].label.toLowerCase()}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {days.length === 0 && (
        <p className="px-4 py-10 text-center text-muted">
          Belum ada catatan di rentang ini.
        </p>
      )}
    </div>
  </section>
);
