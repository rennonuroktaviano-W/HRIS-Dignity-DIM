import { parseId } from "@/lib/server/admin/id";
import { findPayslip } from "@/lib/server/admin/payslips";
import { findHr } from "@/lib/server/admin/session";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/layanan/slip-gaji/[id]">,
) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const id = parseId((await params).id);
  const payslip = id && (await findPayslip(user, id));
  return payslip
    ? uploadResponse(
        payslip.path,
        `Slip gaji ${payslip.name} ${payslip.period}`,
      )
    : new Response("Slip gaji tidak ditemukan", { status: 404 });
}
