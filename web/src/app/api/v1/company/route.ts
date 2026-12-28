import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { companyForApp } from "@/lib/server/company";

export const GET = handle(async (request) =>
  companyForApp((await authenticate(request)).companyId),
);
