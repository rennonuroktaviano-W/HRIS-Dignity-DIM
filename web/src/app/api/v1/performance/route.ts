import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { performanceOverview } from "@/lib/server/performance";

export const GET = handle(async (request) =>
  performanceOverview(await authenticate(request)),
);
