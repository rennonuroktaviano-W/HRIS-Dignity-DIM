import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listFacilities } from "@/lib/server/facilities";

export const GET = handle(async (request) =>
  listFacilities(await authenticate(request)),
);
