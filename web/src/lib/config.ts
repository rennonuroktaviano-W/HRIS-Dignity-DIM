export const siteConfig = {
  name: "HRIS Dignity DIM",
  description: "Sistem informasi sumber daya manusia Dignity DIM.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
