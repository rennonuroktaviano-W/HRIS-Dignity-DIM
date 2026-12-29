import { handle, readJson } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { requestLoan } from "@/lib/server/facilities";

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  return requestLoan(user, await readJson(request));
});
