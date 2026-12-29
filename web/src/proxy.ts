import { NextResponse, type NextRequest } from "next/server";
import { adminCookie, ownerCookie } from "@/lib/config";

/** Alamat aplikasi karyawan versi web yang boleh memakai API. */
const allowedOrigins = new Set(
  (process.env.APP_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

export function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/api/")) {
    // Hanya pintasan. Sesi tetap diperiksa di setiap halaman dan aksi.
    const [cookie, loginPath] = request.nextUrl.pathname.startsWith("/pemilik/")
      ? [ownerCookie, "/pemilik/masuk"]
      : [adminCookie, "/login"];
    return request.method === "GET" && !request.cookies.has(cookie)
      ? NextResponse.redirect(new URL(loginPath, request.url))
      : NextResponse.next();
  }
  const origin = request.headers.get("origin");
  const isAllowed = origin !== null && allowedOrigins.has(origin);
  const response =
    request.method === "OPTIONS"
      ? new NextResponse(null, { status: 204 })
      : NextResponse.next();
  response.headers.set("Vary", "Origin");
  if (isAllowed) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, DELETE");
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Authorization, Content-Type",
    );
    response.headers.set("Access-Control-Max-Age", "86400");
  }
  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/dashboard",
    "/karyawan/:path*",
    "/struktur",
    "/absen/:path*",
    "/cuti/:path*",
    "/layanan/:path*",
    "/pengumuman/:path*",
    "/kantor/:path*",
    "/peminjaman/:path*",
    "/pemilik/klien/:path*",
    "/pemilik/hr/:path*",
    "/pemilik/pin",
  ],
};
