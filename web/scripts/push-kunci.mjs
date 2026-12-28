// Membuat kunci pengirim notifikasi browser dan menyimpannya di .env.local.
// Jalankan sekali dengan `npm run push:kunci`. Kalau kuncinya diganti, semua
// karyawan harus menyalakan notifikasi lagi.
import { createECDH } from "node:crypto";
import { appendFile, readFile } from "node:fs/promises";

const file = new URL("../.env.local", import.meta.url);
const current = await readFile(file, "utf8").catch(() => "");
if (/^VAPID_PRIVATE_KEY=.+/m.test(current)) {
  console.log("Kunci sudah ada di .env.local, jadi tidak diubah.");
} else {
  const pair = createECDH("prime256v1");
  const publicKey = pair.generateKeys("base64url");
  const privateKey = Buffer.from(
    pair.getPrivateKey("hex").padStart(64, "0"),
    "hex",
  ).toString("base64url");
  await appendFile(
    file,
    `${current && !current.endsWith("\n") ? "\n" : ""}VAPID_PUBLIC_KEY=${publicKey}\nVAPID_PRIVATE_KEY=${privateKey}\n`,
  );
  console.log("Kunci notifikasi tersimpan di .env.local.");
}
