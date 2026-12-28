import { handle, readJson } from "@/lib/server/api";
import { checkLocation } from "@/lib/server/attendance";
import { authenticate } from "@/lib/server/auth";
import { readPoint } from "@/lib/server/point";

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  return checkLocation(user, readPoint(await readJson(request)));
});
