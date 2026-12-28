export const siteConfig = {
  name: "Admin Dignity HRIS",
  description: "Website admin dan HR untuk mengelola Dignity HRIS.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

/** Nama cookie sesi HR di web admin. */
export const adminCookie = "dignity_admin";

/** Nama cookie sesi pemilik Dignity. */
export const ownerCookie = "dignity_pemilik";

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
