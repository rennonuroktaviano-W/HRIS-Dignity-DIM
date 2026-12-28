import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listNotifications } from "@/lib/server/notifications";

export const GET = handle(async (request) =>
  listNotifications(await authenticate(request)),
);
