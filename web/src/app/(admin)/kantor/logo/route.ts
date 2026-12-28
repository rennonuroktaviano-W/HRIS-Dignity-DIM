import { findHr } from "@/lib/server/admin/session";
import { findCompanyProfile } from "@/lib/server/company";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET() {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const { logoPath } = await findCompanyProfile(user.companyId);
  return logoPath
    ? uploadResponse(logoPath)
    : new Response("Logo belum diisi", { status: 404 });
}
