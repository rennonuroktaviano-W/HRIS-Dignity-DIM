import "server-only";
import sharp from "sharp";
import { LEAVE } from "@/components/reviews/labels";
import { KINDS, arrivalText } from "@/components/recap/labels";
import { addDays } from "@/utils/calendar";
import { rangeLabel } from "@/utils/date-range";
import { clock, dateTime, longDate } from "@/utils/format";
import {
  arrivalLabel,
  duration,
  minutesToClock,
  toMinutes,
} from "@/utils/punctuality";
import type { ThemeName } from "@/utils/themes";
import { ticksFor } from "@/utils/ticks";
import type { CurrentUser } from "../auth";
import { findCompanyProfile } from "../company";
import { PdfPage, type Picture, renderPdf } from "../pdf/document";
import { textWidth } from "../pdf/helvetica";
import { toLocal } from "../time";
import { readUpload } from "../uploads";
import type { Recap, RecapDay, RecapRow } from "./recap";
import { recapStats, type DayCounts, type RecapStats } from "./recap-stats";

/** A4 dalam poin. */
const SHORT = 595;
const LONG = 842;
const EDGE = 36;
const FOOTER = 34;
/** Batas kolom tanggal yang muat di satu lembar. */
const MAX_MATRIX_DAYS = 31;

type Colors = Record<
  | "deep"
  | "primary"
  | "highlight"
  | "canvas"
  | "tint"
  | "line"
  | "content"
  | "muted"
  | "onDeep",
  string
>;

const colors = (...values: string[]): Colors => {
  const [deep, primary, highlight, canvas, tint, line, content, muted, onDeep] =
    values;
  return {
    deep,
    primary,
    highlight,
    canvas,
    tint,
    line,
    content,
    muted,
    onDeep,
  };
};

/** Sama dengan warna perusahaan di globals.css. */
const THEME_COLORS: Record<ThemeName, Colors> = {
  daun: colors(
    "#0c4a3e",
    "#0f6b57",
    "#c9f26b",
    "#f2f6f3",
    "#e3eee8",
    "#dae6e0",
    "#10241e",
    "#51655e",
    "#b9d3ca",
  ),
  laut: colors(
    "#12306b",
    "#1f57c3",
    "#9be8f8",
    "#f2f5fb",
    "#e2eaf7",
    "#d8e1f0",
    "#101d38",
    "#525f78",
    "#bccbea",
  ),
  bata: colors(
    "#6e2130",
    "#b0344a",
    "#ffc48c",
    "#faf5f4",
    "#f5e5e3",
    "#eedad8",
    "#331519",
    "#75585b",
    "#ebc5c8",
  ),
  anggur: colors(
    "#40276b",
    "#6b3fc0",
    "#ffbee3",
    "#f6f4fb",
    "#ebe5f7",
    "#e1daf0",
    "#21153a",
    "#625879",
    "#d0c2ec",
  ),
  arang: colors(
    "#22272e",
    "#48525f",
    "#ffd84d",
    "#f5f6f7",
    "#e7eaed",
    "#dde1e5",
    "#181c21",
    "#596169",
    "#c3cad2",
  ),
};

const CHART = { late: "#e89a1c", leave: "#4f9fe6", absent: "#c9402c" };
const WHITE = "#ffffff";

type Paper = {
  pages: PdfPage[];
  color: Colors;
  fill: Record<keyof DayCounts, string>;
  /** Judul kecil di atas halaman lanjutan. */
  running: string;
};

/** Rekap seluruh karyawan, atau satu karyawan lengkap dengan catatan hariannya. */
export async function recapPdf(
  user: CurrentUser,
  recap: Recap,
  person: RecapRow | null,
): Promise<Buffer> {
  const company = await findCompanyProfile(user.companyId);
  const color = THEME_COLORS[company.theme];
  const label = rangeLabel(recap);
  const paper: Paper = {
    pages: [],
    color,
    fill: { onTime: color.primary, ...CHART },
    running: `${company.name}, rekap absen ${person ? `${person.name}, ` : ""}${label}`,
  };
  const logo = await readLogo(company.logoPath);
  const stats = recapStats(recap);

  const cover = newPage(paper, SHORT, LONG, false);
  drawHeader(cover, paper, {
    logo,
    company: company.name,
    title: person ? person.name : "Rekap absen",
    label,
    notes: [
      person
        ? `${person.position}, ${person.division}, NIK ${person.number}`
        : `${recap.rows.length} karyawan`,
      `${recap.workingDays} hari kerja`,
      `Dicetak ${dateTime(toLocal(new Date(), user.timezone))}`,
    ],
  });
  drawTiles(cover, paper, stats, 176);
  drawShares(cover, paper, stats, 268);
  if (person) {
    drawDays(paper, cover, 338, person.days);
  } else {
    drawTrend(cover, paper, stats, 338);
    const half = (SHORT - EDGE * 2 - 14) / 2;
    drawRanking(cover, paper, EDGE, 562, half, {
      title: "Paling rajin",
      about: "Hari tepat waktu terbanyak",
      empty: "Belum ada yang tepat waktu.",
      rows: stats.diligent.map((row) => ({
        name: row.name,
        note: `rata-rata datang ${arrivalText(row.arrival)}`,
        value: `${row.onTime} hari`,
        share: row.onTime / stats.diligent[0].onTime,
      })),
      fill: paper.fill.onTime,
    });
    drawRanking(cover, paper, EDGE + half + 14, 562, half, {
      title: "Paling sering terlambat",
      about: "Jumlah dan total lamanya",
      empty: "Tidak ada yang terlambat.",
      rows: stats.oftenLate.map((row) => ({
        name: row.name,
        note: `total ${duration(row.lateMinutes)}`,
        value: `${row.late} kali`,
        share: row.late / stats.oftenLate[0].late,
      })),
      fill: paper.fill.late,
    });
    const second = newPage(paper, SHORT, LONG);
    drawArrivals(second, paper, stats, 62, user.workStart);
    drawDivisions(paper, second, stats, 300);
    drawPeople(paper, recap.rows);
    drawMatrix(paper, recap);
  }
  drawFooters(paper);
  return renderPdf(paper.pages, paper.running, logo);
}

/** Logo menjadi JPEG berlatar putih, bentuk yang bisa langsung masuk PDF. */
async function readLogo(path: string | null): Promise<Picture | null> {
  const file = path && (await readUpload(path));
  if (!file) return null;
  try {
    const { data, info } = await sharp(file.bytes)
      .resize(240, 240, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: WHITE })
      .jpeg({ quality: 90 })
      .toBuffer({ resolveWithObject: true });
    // Logo hitam putih harus tetap tiga warna, sesuai keterangan di PDF-nya.
    if (info.channels !== 3) return null;
    return { jpeg: data, width: info.width, height: info.height };
  } catch (error) {
    console.error("Logo tidak bisa masuk PDF", error);
    return null;
  }
}

function newPage(paper: Paper, width: number, height: number, hasTop = true) {
  const page = new PdfPage(width, height);
  paper.pages.push(page);
  if (hasTop) {
    page.text(paper.running, EDGE, 32, {
      size: 8,
      color: paper.color.muted,
      max: width - EDGE * 2,
    });
    page.line(EDGE, 40, width - EDGE, 40, paper.color.line);
  }
  return page;
}

function drawFooters({ pages, color }: Paper) {
  pages.forEach((page, index) => {
    const y = page.height - 18;
    page.text("Dignity HRIS", EDGE, y, {
      size: 8,
      bold: true,
      color: color.muted,
    });
    page.text(
      `Halaman ${index + 1} dari ${pages.length}`,
      page.width - EDGE,
      y,
      {
        size: 8,
        color: color.muted,
        align: "right",
      },
    );
  });
}

function drawHeader(
  page: PdfPage,
  { color }: Paper,
  {
    logo,
    company,
    title,
    label,
    notes,
  }: {
    logo: Picture | null;
    company: string;
    title: string;
    label: string;
    notes: string[];
  },
) {
  page.box(0, 0, page.width, 156, color.deep);
  // Pola kotak seperti di aplikasi.
  for (let index = 0; index < 5; index++) {
    const x = page.width - 34 * (index + 1);
    page.box(
      x,
      0,
      34,
      34,
      index % 2 ? color.primary : color.highlight,
      index % 3 ? 17 : 0,
    );
    if (index < 3)
      page.box(x, 34, 34, 34, index % 2 ? color.highlight : color.primary, 17);
  }
  page.box(EDGE, 28, 40, 40, WHITE, 11);
  if (logo) {
    const scale = 30 / Math.max(logo.width, logo.height);
    const [width, height] = [logo.width * scale, logo.height * scale];
    page.picture(EDGE + 20 - width / 2, 48 - height / 2, width, height);
  } else {
    page.text(company.trim().charAt(0).toUpperCase(), EDGE + 20, 55, {
      size: 20,
      bold: true,
      color: color.deep,
      align: "center",
    });
  }
  page.text(company, EDGE + 52, 52, {
    size: 13,
    bold: true,
    color: WHITE,
    max: page.width - EDGE - 52 - 190,
  });
  page.text(title, EDGE, 104, {
    size: 26,
    bold: true,
    color: WHITE,
    max: page.width - EDGE * 2,
  });
  page.text(label, EDGE, 122, { size: 12, bold: true, color: color.highlight });
  page.text(notes.join("   |   "), EDGE, 140, {
    size: 9,
    color: color.onDeep,
    max: page.width - EDGE * 2,
  });
}

function drawTiles(
  page: PdfPage,
  { color }: Paper,
  stats: RecapStats,
  y: number,
) {
  const { attendanceRate, onTimeRate, totals, present, arrival } = stats;
  const rate = (value: number | null) => (value === null ? "-" : `${value}%`);
  const tiles = [
    [
      "Kehadiran",
      rate(attendanceRate),
      `${present} dari ${present + totals.absent} hari`,
    ],
    [
      "Tepat waktu",
      rate(onTimeRate),
      `${totals.onTime} dari ${present} kali hadir`,
    ],
    [
      "Terlambat",
      `${totals.late} kali`,
      totals.late
        ? `rata-rata ${duration(stats.lateMinutes / totals.late)}`
        : "tidak ada",
    ],
    [
      "Rata-rata datang",
      arrivalText(arrival),
      `pulang cepat ${stats.leftEarly} kali`,
    ],
  ];
  const gap = 10;
  const width = (page.width - EDGE * 2 - gap * 3) / 4;
  tiles.forEach(([label, value, note], index) => {
    const x = EDGE + index * (width + gap);
    page.box(x, y, width, 76, color.canvas, 14);
    page.text(label, x + 12, y + 20, { size: 9, color: color.muted });
    page.text(value, x + 12, y + 46, {
      size: 22,
      bold: true,
      color: color.content,
    });
    page.text(note, x + 12, y + 63, {
      size: 8,
      color: color.muted,
      max: width - 20,
    });
  });
}

/** Satu batang yang membagi semua hari karyawan, dengan keterangannya. */
function drawShares(
  page: PdfPage,
  { color, fill }: Paper,
  stats: RecapStats,
  y: number,
) {
  const total = KINDS.reduce((sum, { key }) => sum + stats.totals[key], 0);
  const width = page.width - EDGE * 2;
  page.box(EDGE, y, width, 14, color.tint, 7);
  let x = EDGE;
  if (total > 0) {
    for (const { key } of KINDS) {
      const part = (stats.totals[key] / total) * width;
      page.box(x, y, Math.max(0, part - 1.5), 14, fill[key], 3);
      x += part;
    }
  }
  drawLegend(page, color, fill, EDGE, y + 32, (key) => stats.totals[key]);
}

function drawLegend(
  page: PdfPage,
  color: Colors,
  fill: Paper["fill"],
  start: number,
  y: number,
  valueOf?: (key: keyof DayCounts) => number,
) {
  let x = start;
  for (const { key, label } of KINDS) {
    page.box(x, y - 7, 8, 8, fill[key], 4);
    page.text(label, x + 13, y, { size: 9, color: color.content });
    x += 13 + textWidth(label, 9);
    if (valueOf) {
      const value = String(valueOf(key));
      page.text(value, x + 5, y, { size: 9, bold: true, color: color.content });
      x += 5 + textWidth(value, 9, true);
    }
    x += 18;
  }
}

const heading = (
  page: PdfPage,
  color: Colors,
  title: string,
  about: string,
  x: number,
  y: number,
) => {
  page.text(title, x, y, { size: 14, bold: true, color: color.content });
  page.text(about, x, y + 13, { size: 9, color: color.muted });
};

/** Garis bantu dan angkanya. Hasilnya nilai paling atas. */
function drawGrid(page: PdfPage, color: Colors, frame: Frame, max: number) {
  const ticks = ticksFor(max);
  const top = ticks.at(-1)!;
  for (const value of ticks) {
    const y = frame.y + frame.height * (1 - value / top);
    page.line(frame.x, y, frame.x + frame.width, y, color.line);
    page.text(value, frame.x - 6, y + 3, {
      size: 8,
      color: color.muted,
      align: "right",
    });
  }
  return top;
}

type Frame = { x: number; y: number; width: number; height: number };

function drawTrend(
  page: PdfPage,
  { color, fill }: Paper,
  stats: RecapStats,
  y: number,
) {
  const { trend, trendUnit } = stats;
  heading(
    page,
    color,
    `Kehadiran per ${trendUnit}`,
    trendUnit === "hari"
      ? "Jumlah karyawan di setiap hari kerja"
      : `Jumlah hari karyawan di setiap ${trendUnit}`,
    EDGE,
    y,
  );
  const frame = {
    x: EDGE + 28,
    y: y + 28,
    width: page.width - EDGE * 2 - 28,
    height: 146,
  };
  const totalOf = (bar: DayCounts) =>
    KINDS.reduce((sum, { key }) => sum + bar[key], 0);
  const top = drawGrid(page, color, frame, Math.max(1, ...trend.map(totalOf)));
  const slot = frame.width / Math.max(1, trend.length);
  const width = Math.min(26, slot * 0.72);
  trend.forEach((bar, index) => {
    const x = frame.x + slot * (index + 0.5) - width / 2;
    let bottom = frame.y + frame.height;
    for (const { key } of KINDS) {
      const height = (bar[key] / top) * frame.height;
      page.box(x, bottom - height, width, Math.max(0, height - 0.8), fill[key]);
      bottom -= height;
    }
    page.text(bar.label, x + width / 2, frame.y + frame.height + 13, {
      size: slot < 22 ? 7 : 8,
      color: color.muted,
      align: "center",
    });
  });
}

function drawRanking(
  page: PdfPage,
  { color }: Paper,
  x: number,
  y: number,
  width: number,
  {
    title,
    about,
    empty,
    rows,
    fill,
  }: {
    title: string;
    about: string;
    empty: string;
    rows: { name: string; note: string; value: string; share: number }[];
    fill: string;
  },
) {
  page.box(x, y, width, 236, color.canvas, 16);
  heading(page, color, title, about, x + 14, y + 24);
  if (rows.length === 0) {
    page.text(empty, x + 14, y + 66, { size: 9, color: color.muted });
  }
  rows.slice(0, 5).forEach((row, index) => {
    const top = y + 50 + index * 36;
    page.box(
      x + 14,
      top,
      22,
      22,
      index === 0 ? color.highlight : color.tint,
      7,
    );
    page.text(index + 1, x + 25, top + 15, {
      size: 11,
      bold: true,
      color: color.content,
      align: "center",
    });
    const left = x + 44;
    const right = x + width - 14;
    const valueWidth = textWidth(row.value, 10, true);
    page.text(row.name, left, top + 8, {
      size: 10,
      bold: true,
      color: color.content,
      max: right - left - valueWidth - 8,
    });
    page.text(row.value, right, top + 8, {
      size: 10,
      bold: true,
      color: color.content,
      align: "right",
    });
    page.text(row.note, left, top + 18, { size: 8, color: color.muted });
    page.box(left, top + 22, right - left, 4, color.tint, 2);
    page.box(left, top + 22, (right - left) * row.share, 4, fill, 2);
  });
}

function drawArrivals(
  page: PdfPage,
  { color, fill }: Paper,
  { arrivals }: RecapStats,
  y: number,
  workStart: string,
) {
  const start = toMinutes(workStart);
  heading(
    page,
    color,
    "Jam datang",
    `Berapa kali karyawan absen masuk di setiap 15 menit. Jam masuk ${minutesToClock(start)}.`,
    EDGE,
    y + 6,
  );
  const frame = {
    x: EDGE + 28,
    y: y + 48,
    width: page.width - EDGE * 2 - 28,
    height: 130,
  };
  const top = drawGrid(
    page,
    color,
    frame,
    Math.max(1, ...arrivals.map(({ count }) => count)),
  );
  const slot = frame.width / arrivals.length;
  arrivals.forEach(({ from, count, isLate }, index) => {
    const x = frame.x + slot * index;
    const height = (count / top) * frame.height;
    page.box(
      x + 2,
      frame.y + frame.height - height,
      slot - 4,
      height,
      isLate ? fill.late : fill.onTime,
    );
    if (count > 0) {
      page.text(count, x + slot / 2, frame.y + frame.height - height - 4, {
        size: 8,
        bold: true,
        color: color.content,
        align: "center",
      });
    }
    if (index > 0) {
      page.text(minutesToClock(start + from), x, frame.y + frame.height + 13, {
        size: 8,
        color: color.muted,
        align: "center",
      });
    }
    if (from === 0) {
      page.line(x, frame.y - 6, x, frame.y + frame.height, color.content, {
        isDashed: true,
        width: 1,
      });
      page.text("Jam masuk", x, frame.y - 10, {
        size: 8,
        bold: true,
        color: color.content,
        align: "center",
      });
    }
  });
}

function drawDivisions(
  paper: Paper,
  first: PdfPage,
  { divisions }: RecapStats,
  start: number,
) {
  const { color, fill } = paper;
  let page = first;
  let y = start;
  heading(
    page,
    color,
    "Tepat waktu per divisi",
    "Dari semua hari hadir di divisi itu",
    EDGE,
    y,
  );
  y += 32;
  for (const { name, members, late, absent, rate } of divisions) {
    if (y > page.height - FOOTER - 30) {
      page = newPage(paper, SHORT, LONG);
      y = 62;
    }
    const width = page.width - EDGE * 2;
    page.text(name, EDGE, y, {
      size: 10,
      bold: true,
      color: color.content,
      max: 220,
    });
    page.text(
      `${members} orang, ${late} kali terlambat, ${absent} tidak absen`,
      page.width - EDGE - 44,
      y,
      { size: 8.5, color: color.muted, align: "right" },
    );
    page.text(`${rate}%`, page.width - EDGE, y, {
      size: 11,
      bold: true,
      color: color.content,
      align: "right",
    });
    page.box(EDGE, y + 6, width, 7, color.tint, 3.5);
    page.box(EDGE, y + 6, (width * rate!) / 100, 7, fill.onTime, 3.5);
    y += 30;
  }
}

type Column<T> = {
  title: string;
  width: number;
  align?: "right" | "center";
  bold?: boolean;
  value: (row: T) => string;
  /** Titik warna di depan isinya. */
  dot?: (row: T) => string;
};

/** Tabel yang bersambung ke halaman berikutnya, lengkap dengan judul kolom. */
function drawTable<T>(
  paper: Paper,
  rows: T[],
  columns: Column<T>[],
  {
    page: first,
    y: start,
    size,
    empty,
  }: { page: PdfPage; y: number; size: [number, number]; empty: string },
) {
  const { color } = paper;
  const HEIGHT = 20;
  let page = first;
  let y = start;
  const drawCells = (
    write: (column: Column<T>) => { text: string; style: object; dot?: string },
  ) => {
    let x = EDGE;
    for (const column of columns) {
      const { text, style, dot } = write(column);
      const inset = dot ? 11 : 0;
      if (dot) page.box(x + 6, y + 7, 7, 7, dot, 3.5);
      page.text(
        text,
        column.align === "right"
          ? x + column.width - 6
          : column.align === "center"
            ? x + column.width / 2
            : x + 6 + inset,
        y + 13.5,
        {
          size: 8.5,
          align: column.align,
          max: column.width - 9 - inset,
          ...style,
        },
      );
      x += column.width;
    }
  };
  const width = columns.reduce((sum, column) => sum + column.width, 0);
  const drawHead = () => {
    page.box(EDGE, y, width, HEIGHT, color.deep, 7);
    drawCells(({ title }) => ({
      text: title,
      style: { color: WHITE, bold: true, size: 8 },
    }));
    y += HEIGHT + 2;
  };
  drawHead();
  if (rows.length === 0) {
    page.text(empty, EDGE + 6, y + 16, { size: 9, color: color.muted });
  }
  rows.forEach((row, index) => {
    if (y + HEIGHT > page.height - FOOTER) {
      page = newPage(paper, ...size);
      y = 52;
      drawHead();
    }
    if (index % 2) page.box(EDGE, y, width, HEIGHT, color.canvas, 5);
    drawCells((column) => ({
      text: column.value(row),
      style: { color: color.content, bold: column.bold },
      dot: column.dot?.(row),
    }));
    y += HEIGHT;
  });
}

function drawPeople(paper: Paper, rows: RecapRow[]) {
  const page = newPage(paper, LONG, SHORT);
  heading(
    page,
    paper.color,
    "Semua karyawan",
    "Hadir sudah termasuk terlambat dan absen luar yang ditolak",
    EDGE,
    62,
  );
  const count = (
    title: string,
    width: number,
    value: (row: RecapRow) => string | number,
  ): Column<RecapRow> => ({
    title,
    width,
    align: "right",
    value: (row) => String(value(row)),
  });
  drawTable(
    paper,
    rows,
    [
      { title: "Nama", width: 148, bold: true, value: (row) => row.name },
      { title: "Divisi", width: 104, value: (row) => row.division },
      count("Hadir", 40, (row) => row.present),
      count("Tepat waktu", 58, (row) => row.onTime),
      count("Terlambat", 52, (row) => row.late),
      count("Lama terlambat", 86, (row) =>
        row.late ? duration(row.lateMinutes) : "-",
      ),
      count("Rata datang", 58, (row) => arrivalText(row.arrival)),
      count("Pulang cepat", 60, (row) => row.leftEarly),
      count("Cuti", 34, (row) => row.annual),
      count("Izin", 32, (row) => row.permit),
      count("Sakit", 34, (row) => row.sick),
      count("Tidak absen", 64, (row) => row.absent),
    ],
    { page, y: 86, size: [LONG, SHORT], empty: "Belum ada karyawan." },
  );
}

const kindOf = ({ status }: RecapDay): keyof DayCounts =>
  status === "present"
    ? "onTime"
    : status === "late" || status === "absent"
      ? status
      : "leave";

/** Jam datang setiap karyawan di setiap tanggal, untuk rentang sampai 31 hari. */
function drawMatrix(paper: Paper, { from, to, rows }: Recap) {
  const dates: string[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);
  if (dates.length > MAX_MATRIX_DAYS) return;
  const { color, fill } = paper;
  const NAME = 146;
  const ROW = 17;
  const cell = Math.min(34, (LONG - EDGE * 2 - NAME) / dates.length);
  let page!: PdfPage;
  let y = 0;
  const start = (isFirst: boolean) => {
    page = newPage(paper, LONG, SHORT);
    y = 52;
    if (isFirst) {
      heading(
        page,
        color,
        "Jam datang setiap hari",
        "C cuti, I izin, S sakit, T tidak absen",
        EDGE,
        62,
      );
      drawLegend(page, color, fill, LONG - EDGE - 330, 68);
      y = 86;
    }
    dates.forEach((date, index) =>
      page.text(
        Number(date.slice(8)),
        EDGE + NAME + cell * (index + 0.5),
        y + 9,
        {
          size: 8,
          bold: true,
          color: isWeekend(date) ? color.muted : color.content,
          align: "center",
        },
      ),
    );
    y += 15;
  };
  start(true);
  for (const row of rows) {
    if (y + ROW > page.height - FOOTER) start(false);
    page.text(row.name, EDGE, y + 11.5, {
      size: 8.5,
      bold: true,
      color: color.content,
      max: NAME - 8,
    });
    const days = new Map(row.days.map((day) => [day.date, day]));
    dates.forEach((date, index) => {
      const x = EDGE + NAME + cell * index;
      const day = days.get(date);
      page.box(
        x + 0.8,
        y + 0.8,
        cell - 1.6,
        ROW - 1.6,
        day ? fill[kindOf(day)] : color.canvas,
        3,
      );
      if (!day) return;
      page.text(
        day.checkIn
          ? clock(day.checkIn)
          : day.status === "absent"
            ? "T"
            : day.status === "present" || day.status === "late"
              ? "-"
              : LEAVE[day.status].charAt(0),
        x + cell / 2,
        y + 11,
        {
          size: day.checkIn ? 6.3 : 7.5,
          bold: true,
          color:
            day.status === "late" || kindOf(day) === "leave"
              ? "#16202a"
              : WHITE,
          align: "center",
        },
      );
    });
    y += ROW;
  }
}

const isWeekend = (date: string) =>
  [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay());

const statusText = (day: RecapDay) =>
  day.status === "absent"
    ? "Tidak absen"
    : day.status === "present" || day.status === "late"
      ? arrivalLabel(day.status, day.late)
      : LEAVE[day.status];

/** Catatan harian satu karyawan. */
function drawDays(paper: Paper, page: PdfPage, y: number, days: RecapDay[]) {
  heading(
    page,
    paper.color,
    "Catatan harian",
    "Dari tanggal paling awal",
    EDGE,
    y,
  );
  drawTable(
    paper,
    days,
    [
      {
        title: "Tanggal",
        width: 134,
        bold: true,
        value: (day) => longDate(day.date, true),
      },
      {
        title: "Status",
        width: 128,
        value: statusText,
        dot: (day) => paper.fill[kindOf(day)],
      },
      {
        title: "Masuk",
        width: 42,
        align: "right",
        value: (day) => (day.checkIn ? clock(day.checkIn) : "-"),
      },
      {
        title: "Pulang",
        width: 42,
        align: "right",
        value: (day) => (day.checkOut ? clock(day.checkOut) : "-"),
      },
      {
        title: "Lama kerja",
        width: 78,
        align: "right",
        value: (day) => (day.worked === null ? "-" : duration(day.worked)),
      },
      { title: "Lokasi", width: 99, value: (day) => day.place ?? "-" },
    ],
    { page, y: y + 24, size: [SHORT, LONG], empty: "Belum ada catatan." },
  );
}
