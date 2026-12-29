import { parseId } from "@/lib/server/admin/id";
import { payslipResponse } from "@/lib/server/payslip-pdf";
import { findOwnPayslip } from "@/lib/server/payslips";
import { expiredLink, userFromLink } from "@/lib/server/signed-link";

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/v1/payslips/[id]/file">,
) {
  const id = parseId((await params).id);
  const { searchParams } = new URL(request.url);
  const user = id && (await userFromLink("payslips", id, searchParams));
  if (!user) return expiredLink();
  const payslip = await findOwnPayslip(user, id);
  return payslip
    ? payslipResponse(user, payslip)
    : new Response("Slip gaji tidak ditemukan", { status: 404 });
}
