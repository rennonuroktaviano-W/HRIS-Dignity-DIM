import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { adminCookie, siteConfig } from "@/lib/config";
import { ADMIN_SESSION_HOURS, findUser, login, logout } from "../auth";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: siteConfig.url.startsWith("https:"),
  path: "/",
} as const;

export const findHr = cache(async () => {
  // Masa berlaku sesi bergantung pada jam, jadi tidak boleh dimuat lebih dulu.
  await connection();
  const token = (await cookies()).get(adminCookie)?.value;
  const user = token ? await findUser(token) : null;
  return user && user.role !== "employee" ? user : null;
});

/** HR yang sedang masuk. Panggil di setiap halaman dan server action. */
export async function requireHr() {
  return (await findHr()) ?? redirect("/login");
}

export async function startSession(
  companyCode: string,
  name: string,
  password: string,
) {
  const token = await login(companyCode, name, password, { forAdmin: true });
  (await cookies()).set(adminCookie, token, {
    ...cookieOptions,
    maxAge: ADMIN_SESSION_HOURS * 3600,
  });
}

export async function endSession() {
  const user = await findHr();
  if (user) await logout(user);
  (await cookies()).delete(adminCookie);
}
