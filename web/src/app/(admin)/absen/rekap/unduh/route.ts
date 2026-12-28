import { monthlyRecap } from "@/lib/server/admin/recap";
import { recapFile } from "@/lib/server/admin/recap-file";
import { findHr } from "@/lib/server/admin/session";

export async function GET(request: Request) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const recap = await monthlyRecap(
    user,
    new URL(request.url).searchParams.get("bulan"),
  );
  return new Response(new Uint8Array(await recapFile(recap)), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="rekap-absen-${recap.month}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
