import "server-only";
import {
  createCipheriv,
  createECDH,
  createPrivateKey,
  hkdfSync,
  randomBytes,
  sign,
} from "node:crypto";

const TTL_SECONDS = 24 * 3600;
const RECORD_SIZE = 4096;

/**
 * Layanan push milik pembuat browser. Alamat lain ditolak, supaya server tidak
 * bisa disuruh menghubungi alamat sembarangan.
 */
const HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^([\w-]+\.)*push\.apple\.com$/,
  /^([\w-]+\.)*push\.services\.mozilla\.com$/,
  /^([\w-]+\.)*notify\.windows\.com$/,
];

export function isPushEndpoint(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname, port } = new URL(value);
  return (
    protocol === "https:" &&
    port === "" &&
    HOSTS.some((host) => host.test(hostname))
  );
}

const encode = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

/** Kunci pengirim dari `npm run push:kunci`. Kosong kalau belum dibuat. */
export function webKeys() {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;
  return VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY
    ? { publicKey: VAPID_PUBLIC_KEY, privateKey: VAPID_PRIVATE_KEY }
    : null;
}

/** Tanda pengenal pengirim menurut RFC 8292. */
function authorization(
  endpoint: string,
  keys: NonNullable<ReturnType<typeof webKeys>>,
) {
  const point = Buffer.from(keys.publicKey, "base64url");
  const key = createPrivateKey({
    format: "jwk",
    key: {
      kty: "EC",
      crv: "P-256",
      d: keys.privateKey,
      x: point.subarray(1, 33).toString("base64url"),
      y: point.subarray(33).toString("base64url"),
    },
  });
  const claims = `${encode({ typ: "JWT", alg: "ES256" })}.${encode({
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: process.env.VAPID_SUBJECT || "mailto:push@example.com",
  })}`;
  const signature = sign("sha256", Buffer.from(claims), {
    key,
    dsaEncoding: "ieee-p1363",
  });
  return `vapid t=${claims}.${signature.toString("base64url")}, k=${keys.publicKey}`;
}

/** Isi terenkripsi menurut RFC 8291, hanya bisa dibuka browser penerima. */
function encrypt(payload: Buffer, p256dh: string, auth: string): Buffer {
  const receiver = Buffer.from(p256dh, "base64url");
  const salt = randomBytes(16);
  const sender = createECDH("prime256v1");
  const own = sender.generateKeys();
  const derive = (ikm: Buffer, from: Buffer, info: Buffer, size: number) =>
    Buffer.from(hkdfSync("sha256", ikm, from, info, size));
  const ikm = derive(
    sender.computeSecret(receiver),
    Buffer.from(auth, "base64url"),
    Buffer.concat([Buffer.from("WebPush: info\0"), receiver, own]),
    32,
  );
  const label = (name: string) => Buffer.from(`Content-Encoding: ${name}\0`);
  const cipher = createCipheriv(
    "aes-128-gcm",
    derive(ikm, salt, label("aes128gcm"), 16),
    derive(ikm, salt, label("nonce"), 12),
  );
  const size = Buffer.alloc(4);
  size.writeUInt32BE(RECORD_SIZE);
  return Buffer.concat([
    salt,
    size,
    Buffer.from([own.length]),
    own,
    // Angka 2 menandai potongan terakhir.
    cipher.update(Buffer.concat([payload, Buffer.from([2])])),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
}

/** Bernilai false kalau perangkatnya sudah tidak ada. */
export async function sendWebPush(
  device: { endpoint: string; p256dh: string; auth: string },
  payload: object,
): Promise<boolean> {
  const keys = webKeys();
  if (!keys) return true;
  const response = await fetch(device.endpoint, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
    headers: {
      Authorization: authorization(device.endpoint, keys),
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: String(TTL_SECONDS),
      Urgency: "high",
    },
    body: new Uint8Array(
      encrypt(Buffer.from(JSON.stringify(payload)), device.p256dh, device.auth),
    ),
  });
  if (response.status === 404 || response.status === 410) return false;
  if (!response.ok) throw new Error(`Push browser ditolak: ${response.status}`);
  return true;
}
