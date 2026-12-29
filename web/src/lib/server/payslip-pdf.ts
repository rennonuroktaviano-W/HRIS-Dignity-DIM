import "server-only";
import { longDate } from "@/utils/format";
import { amountText, payPeriod, payTotals } from "@/utils/payroll";
import type { CurrentUser } from "./auth";
import { findCompanyProfile } from "./company";
import type { Payslip } from "./payslips";
import { PdfPage, renderPdf } from "./pdf/document";
import { readLogo } from "./pdf/logo";
import { localDate } from "./time";

/** Selebar struk, supaya terbaca di layar HP. Tingginya mengikuti isinya. */
const WIDTH = 330;
const EDGE = 26;
const ROW = 17;
const LOGO = 38;

const INK = "#1b1f24";
const MUTED = "#5b636d";
const RULE = "#9aa3ad";

/** Slip gaji berbentuk struk, dibuat dari data tanpa file yang disimpan. */
export async function payslipResponse(user: CurrentUser, payslip: Payslip) {
  const company = await findCompanyProfile(user.companyId);
  const logo = await readLogo(company.logoPath);
  const { added, deducted, takeHome } = payTotals(payslip);
  const { additions, deductions } = payslip;

  // Bagian kepala, lima garis, dua judul, total, dan catatan kaki.
  const rows = additions.length + deductions.length;
  const height = 372 + rows * ROW + (logo ? LOGO + 10 : 0);
  const page = new PdfPage(WIDTH, height);
  const right = WIDTH - EDGE;
  let y = EDGE + 4;

  const rule = () => {
    page.line(EDGE, y, right, y, RULE, { isDashed: true });
    y += ROW + 2;
  };
  const row = (label: string, value: string, bold = false) => {
    page.text(label, EDGE, y, { size: 9.5, bold, color: INK, max: 165 });
    page.text(value, right, y, {
      size: 9.5,
      bold,
      color: INK,
      align: "right",
      max: 150,
    });
    y += ROW;
  };
  const center = (text: string, size: number, bold: boolean, color = INK) =>
    page.text(text, WIDTH / 2, y, {
      size,
      bold,
      color,
      align: "center",
      max: WIDTH - EDGE * 2,
    });

  if (logo) {
    const scale = LOGO / Math.max(logo.width, logo.height);
    const [width, tall] = [logo.width * scale, logo.height * scale];
    page.picture((WIDTH - width) / 2, y + (LOGO - tall) / 2, width, tall);
    y += LOGO + 10;
  }
  y += 10;
  center(company.name, 12, true);
  y += 17;
  center("SLIP GAJI", 10, true);
  y += 15;
  center(payPeriod(payslip.period), 9.5, false, MUTED);
  y += 14;
  rule();
  row("Nama", payslip.name);
  row("NIK", payslip.number);
  row("Rekening", `${payslip.bank} ${payslip.account}`);
  y -= 4;
  rule();
  row("Gaji saat ini", amountText(payslip.salary));
  y -= 4;
  rule();
  row("PENAMBAH", "", true);
  for (const { name, amount } of additions) row(name, amountText(amount));
  row("Total penambah", amountText(added));
  y -= 4;
  rule();
  row("PENGURANG", "", true);
  for (const { name, amount } of deductions) row(name, amountText(amount));
  row("Total pengurang", amountText(deducted));
  y -= 4;
  rule();
  y += 4;
  page.text("TOTAL THP", EDGE, y, { size: 13, bold: true, color: INK });
  page.text(`Rp ${amountText(takeHome)}`, right, y, {
    size: 13,
    bold: true,
    color: INK,
    align: "right",
  });
  y += 16;
  rule();
  center(
    `Dibuat Dignity HRIS, ${longDate(localDate(new Date(), user.timezone))}`,
    8,
    false,
    MUTED,
  );

  const title = `Slip gaji ${payslip.name} ${payslip.period}`;
  return new Response(new Uint8Array(renderPdf([page], title, logo)), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(title).replace(/['()*]/g, "")}.pdf`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
