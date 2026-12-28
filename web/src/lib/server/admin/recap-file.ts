import "server-only";
import writeXlsxFile, { type Cell } from "write-excel-file/node";
import { LEAVE, REVIEW } from "@/components/reviews/labels";
import { clock, longMonth } from "@/utils/format";
import type { Recap, RecapDay } from "./recap";

const STATUS: Record<RecapDay["status"], string> = {
  present: "Tepat waktu",
  late: "Terlambat",
  absent: "Tidak absen",
  ...LEAVE,
};

const text = (value: string | null): Cell => ({
  type: String,
  value: value ?? "",
});
const count = (value: number): Cell => ({ type: Number, value });
const header = (labels: string[]): Cell[] =>
  labels.map((value) => ({ type: String, value, fontWeight: "bold" }));

/** File Excel berisi ringkasan per karyawan dan catatan per hari. */
export function recapFile({ month, rows }: Recap): Promise<Buffer> {
  return writeXlsxFile([
    {
      sheet: `Rekap ${longMonth(month)}`,
      stickyRowsCount: 1,
      columns: [30, 16, 20, 9, 11, 9, 9, 9, 13, 13].map((width) => ({ width })),
      data: [
        header([
          "Nama",
          "NIK",
          "Divisi",
          "Hadir",
          "Terlambat",
          "Cuti",
          "Izin",
          "Sakit",
          "Tidak absen",
          "Luar ditolak",
        ]),
        ...rows.map((row) => [
          text(row.name),
          text(row.number),
          text(row.division),
          ...[
            row.present,
            row.late,
            row.annual,
            row.permit,
            row.sick,
            row.absent,
            row.rejected,
          ].map(count),
        ]),
      ],
    },
    {
      sheet: "Harian",
      stickyRowsCount: 1,
      columns: [12, 30, 16, 14, 9, 9, 30, 14].map((width) => ({ width })),
      data: [
        header([
          "Tanggal",
          "Nama",
          "NIK",
          "Status",
          "Masuk",
          "Pulang",
          "Lokasi",
          "Absen luar",
        ]),
        ...rows.flatMap((row) =>
          row.days.map((day): Cell[] => [
            {
              type: Date,
              value: new Date(`${day.date}T00:00:00Z`),
              format: "dd/mm/yyyy",
            },
            text(row.name),
            text(row.number),
            text(STATUS[day.status]),
            text(day.checkIn && clock(day.checkIn)),
            text(day.checkOut && clock(day.checkOut)),
            text(day.place),
            text(day.review && REVIEW[day.review].label),
          ]),
        ),
      ],
    },
  ]).toBuffer();
}
