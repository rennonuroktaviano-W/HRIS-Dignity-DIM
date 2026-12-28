import { listAnnouncements } from "@/lib/server/announcements";
import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";

export const GET = handle(async (request) =>
  listAnnouncements(await authenticate(request)),
);
