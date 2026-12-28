import { parseId } from "@/lib/server/admin/id";
import { findCompanyProfile } from "@/lib/server/company";
import { findOwner } from "@/lib/server/owner/session";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/pemilik/klien/[id]/logo">,
) {
  if (!(await findOwner())) return new Response("Masuk dulu", { status: 401 });
  const id = parseId((await params).id);
  const company = id && (await findCompanyProfile(id));
  return company && company.logoPath
    ? uploadResponse(company.logoPath)
    : new Response("Logo belum diisi", { status: 404 });
}
