import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listPayslips } from "@/lib/server/payslips";

export const GET = handle(async (request) =>
  listPayslips(await authenticate(request)),
);
