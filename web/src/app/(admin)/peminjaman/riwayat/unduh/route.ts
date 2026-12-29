import { loansCsv } from "@/lib/server/admin/facilities";
import { findHr } from "@/lib/server/admin/session";
import { localDate } from "@/lib/server/time";

export async function GET() {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const today = localDate(new Date(), user.timezone);
  return new Response(await loansCsv(user), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="peminjaman-${today}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
