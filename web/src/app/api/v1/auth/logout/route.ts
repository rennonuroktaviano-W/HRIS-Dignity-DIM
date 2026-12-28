import { handle } from "@/lib/server/api";
import { authenticate, logout } from "@/lib/server/auth";

export const POST = handle(async (request) => {
  await logout(await authenticate(request));
});
