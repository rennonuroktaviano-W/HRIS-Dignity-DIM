import "server-only";
import { sign } from "node:crypto";
import { readFile } from "node:fs/promises";

type ServiceAccount = {
  project_id: string;
  client_email: string;
  private_key: string;
  token_uri: string;
};

/** Samakan dengan MainActivity.kt di aplikasi Android. */
const CHANNEL = "dignity";

let account: Promise<ServiceAccount> | undefined;
let access: { token: string; expiresAt: number } | undefined;

/** File kunci Firebase berada di luar repo dan ditunjuk lewat .env.local. */
export const hasFirebase = () => Boolean(process.env.FIREBASE_KEY_FILE);

const encode = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

async function accessToken(key: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (access && access.expiresAt > now + 60) return access.token;
  const claims = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: key.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: key.token_uri,
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = sign("sha256", Buffer.from(claims), key.private_key);
  const response = await fetch(key.token_uri, {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${claims}.${signature.toString("base64url")}`,
    }),
  });
  if (!response.ok) throw new Error(`Login Firebase gagal: ${response.status}`);
  const body = (await response.json()) as {
    access_token: string;
    expires_in: number;
  };
  access = { token: body.access_token, expiresAt: now + body.expires_in };
  return access.token;
}

/** Bernilai false kalau aplikasinya sudah dihapus dari HP itu. */
export async function sendFirebase(
  fid: string,
  { title, body, type }: { title: string; body: string; type: string },
): Promise<boolean> {
  const path = process.env.FIREBASE_KEY_FILE;
  if (!path) return true;
  account ??= readFile(path, "utf8").then(
    (file) => JSON.parse(file) as ServiceAccount,
  );
  const key = await account.catch((error) => {
    // Dibaca ulang di kiriman berikutnya, siapa tahu filenya sudah benar.
    account = undefined;
    throw error;
  });
  const response = await fetch(
    `https://fcm.googleapis.com/v1/projects/${key.project_id}/messages:send`,
    {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: `Bearer ${await accessToken(key)}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: {
          fid,
          notification: { title, body },
          data: { type },
          android: {
            priority: "HIGH",
            ttl: "86400s",
            notification: { channel_id: CHANNEL },
          },
        },
      }),
    },
  );
  if (response.status === 404) return false;
  if (!response.ok) throw new Error(`Firebase menolak: ${response.status}`);
  return true;
}
