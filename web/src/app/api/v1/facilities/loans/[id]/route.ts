import { readPathId } from "@/lib/server/admin/id";
import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { cancelLoan } from "@/lib/server/facilities";

export const DELETE = handle<RouteContext<"/api/v1/facilities/loans/[id]">>(
  async (request, { params }) =>
    cancelLoan(await authenticate(request), readPathId((await params).id)),
);
