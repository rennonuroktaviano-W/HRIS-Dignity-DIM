import { handle, readJson, text } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listVisits, planVisit } from "@/lib/server/visits";

export const GET = handle(async (request) =>
  listVisits(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const body = await readJson(request);
  return planVisit(user, {
    date: body.date,
    client: text(body.client, "Isi nama nasabah", 150),
    address: text(body.address, "Isi alamat", 300),
    purpose: text(body.purpose, "Isi tujuan kunjungan", 300),
  });
});
