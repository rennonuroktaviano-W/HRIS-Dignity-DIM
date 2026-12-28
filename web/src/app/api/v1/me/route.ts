import { handle } from "@/lib/server/api";
import { authenticate, profile } from "@/lib/server/auth";

export const GET = handle(async (request) =>
  profile(await authenticate(request)),
);
