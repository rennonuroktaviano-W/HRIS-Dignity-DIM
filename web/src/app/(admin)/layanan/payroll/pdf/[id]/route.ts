import { parseId } from "@/lib/server/admin/id";
import { findHr } from "@/lib/server/admin/session";
import { payslipResponse } from "@/lib/server/payslip-pdf";
import { findCompanyPayslip } from "@/lib/server/payslips";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/layanan/payroll/pdf/[id]">,
) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const id = parseId((await params).id);
  const payslip = id && (await findCompanyPayslip(user, id));
  return payslip
    ? payslipResponse(user, payslip)
    : new Response("Slip gaji tidak ditemukan", { status: 404 });
}
