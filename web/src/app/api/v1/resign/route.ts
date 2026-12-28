import { handle, readJson, text } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import {
  cancelResign,
  resignOverview,
  submitResign,
} from "@/lib/server/resign";

export const GET = handle(async (request) =>
  resignOverview(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const body = await readJson(request);
  return submitResign(user, {
    lastDay: body.lastDay,
    reason: text(body.reason, "Isi alasan", 500),
  });
});

export const DELETE = handle(async (request) =>
  cancelResign(await authenticate(request)),
);
