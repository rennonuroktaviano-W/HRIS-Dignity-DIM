import "server-only";
import { createHash } from "node:crypto";
import { invalid } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { hasFirebase, sendFirebase } from "./firebase";
import { isPushEndpoint, sendWebPush, webKeys } from "./web-push";

export type PushContent = { type: string; title: string; body: string };

/** Penerima notifikasi: satu karyawan, atau seluruh perusahaan. */
export type Audience = { employeeId: number } | { companyId: number };

/** Syarat untuk karyawan bernama `e`, beserta nilainya. */
export const audienceFilter = (audience: Audience): [string, number] =>
  "employeeId" in audience
    ? ["e.id = ?", audience.employeeId]
    : ["e.company_id = ?", audience.companyId];

/** Banyaknya kiriman yang berjalan bersamaan. */
const BATCH = 20;

/** ID instalasi aplikasi Android dari Firebase. */
const INSTALLATION_ID = /^[\w-]{22}$/;

const hashOf = (endpoint: string) =>
  createHash("sha256").update(endpoint).digest();

/** Cara yang sudah disiapkan di server. `webKey` untuk mendaftarkan browser. */
export const pushOptions = () => ({
  webKey: webKeys()?.publicKey ?? null,
  android: hasFirebase(),
});

const isKey = (value: unknown, bytes: number): value is string =>
  typeof value === "string" &&
  /^[\w-]+$/.test(value) &&
  Buffer.from(value, "base64url").length === bytes;

export async function saveDevice(
  user: CurrentUser,
  input: Record<string, unknown>,
) {
  const { endpoint } = input;
  const isAndroid = input.kind === "android";
  if (
    typeof endpoint !== "string" ||
    endpoint.length > 1024 ||
    !(isAndroid
      ? INSTALLATION_ID.test(endpoint)
      : isPushEndpoint(endpoint) &&
        isKey(input.p256dh, 65) &&
        isKey(input.auth, 16))
  ) {
    throw invalid("Perangkat tidak dikenal");
  }
  // Satu perangkat hanya milik akun yang terakhir masuk di sana.
  await execute(
    `INSERT INTO push_devices (endpoint_hash, token_hash, kind, endpoint, p256dh, auth)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE token_hash = VALUES(token_hash),
       p256dh = VALUES(p256dh), auth = VALUES(auth)`,
    [
      hashOf(endpoint),
      user.tokenHash,
      isAndroid ? "android" : "web",
      endpoint,
      isAndroid ? null : String(input.p256dh),
      isAndroid ? null : String(input.auth),
    ],
  );
}

/** Berhenti mengirim ke perangkat yang sedang dipakai. */
export async function removeDevice(user: CurrentUser) {
  await execute("DELETE FROM push_devices WHERE token_hash = ?", [
    user.tokenHash,
  ]);
}

/** Mengirim ke semua perangkat penerima. Kegagalan hanya dicatat. */
export async function push(audience: Audience, content: PushContent) {
  if (!webKeys() && !hasFirebase()) return;
  const [filter, value] = audienceFilter(audience);
  const devices = await query<
    { endpoint: string } & (
      { kind: "web"; p256dh: string; auth: string } | { kind: "android" }
    )
  >(
    `SELECT d.kind, d.endpoint, d.p256dh, d.auth
     FROM push_devices d
     JOIN sessions s ON s.token_hash = d.token_hash AND s.expires_at > ?
     JOIN users u ON u.id = s.user_id AND u.is_active
     JOIN employees e ON e.id = u.employee_id AND e.is_active
     WHERE ${filter}`,
    [new Date(), value],
  );
  for (let start = 0; start < devices.length; start += BATCH) {
    await Promise.all(
      devices.slice(start, start + BATCH).map(async (device) => {
        try {
          const isAlive =
            device.kind === "android"
              ? await sendFirebase(device.endpoint, content)
              : await sendWebPush(device, content);
          if (!isAlive) {
            await execute("DELETE FROM push_devices WHERE endpoint_hash = ?", [
              hashOf(device.endpoint),
            ]);
          }
        } catch (error) {
          console.error("Notifikasi tidak terkirim", error);
        }
      }),
    );
  }
}
