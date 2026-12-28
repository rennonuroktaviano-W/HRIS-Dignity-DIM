export const siteConfig = {
  name: "Admin HRIS Dignity DIM",
  description: "Website admin dan HR untuk mengelola HRIS Dignity DIM.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
