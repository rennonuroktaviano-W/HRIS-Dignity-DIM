import "server-only";
import type { CompanyProfile } from "@/types/admin";
import { query } from "./db";
import { readUpload } from "./uploads";

type Row = CompanyProfile & { logoPath: string | null };

/** Profil perusahaan, termasuk lokasi logo yang hanya dipakai server. */
export async function findCompanyProfile(companyId: number): Promise<Row> {
  const [row] = await query<Row>(
    `SELECT name, code, industry, tax_id AS taxId, phone, email, website,
            address, theme, logo_path AS logoPath
     FROM companies WHERE id = ?`,
    [companyId],
  );
  return row;
}

/** Profil untuk aplikasi karyawan. Logonya ikut sebagai base64. */
export async function companyForApp(companyId: number) {
  const { name, phone, email, website, address, logoPath } =
    await findCompanyProfile(companyId);
  const logo = logoPath && (await readUpload(logoPath));
  return {
    name,
    phone,
    email,
    website,
    address,
    logo: logo ? logo.bytes.toString("base64") : null,
  };
}
