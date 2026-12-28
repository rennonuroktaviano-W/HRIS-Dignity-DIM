import { parseId } from "@/lib/server/admin/id";
import { attendanceRecap, readRange } from "@/lib/server/admin/recap";
import { recapPdf } from "@/lib/server/admin/recap-pdf";
import { findHr } from "@/lib/server/admin/session";

/** File PDF rekap semua karyawan, atau satu karyawan lewat isian `karyawan`. */
export async function GET(request: Request) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const { searchParams } = new URL(request.url);
  const range = await readRange(user, Object.fromEntries(searchParams));
  const isPersonal = searchParams.has("karyawan");
  const employeeId = isPersonal ? parseId(searchParams.get("karyawan")) : null;
  const recap =
    isPersonal && employeeId === null
      ? null
      : await attendanceRecap(user, range, employeeId);
  const person = isPersonal ? (recap?.rows[0] ?? null) : null;
  if (!recap || (isPersonal && !person)) {
    return new Response("Karyawan tidak ditemukan", { status: 404 });
  }
  const name = person
    ? `-${person.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
    : "";
  return new Response(new Uint8Array(await recapPdf(user, recap, person)), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="rekap-absen${name}-${range.from}-${range.to}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
