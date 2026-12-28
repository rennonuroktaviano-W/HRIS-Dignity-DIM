import { readPathId } from "@/lib/server/admin/id";
import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { deleteReport } from "@/lib/server/performance";

export const DELETE = handle<RouteContext<"/api/v1/performance/reports/[id]">>(
  async (request, { params }) => {
    const user = await authenticate(request);
    return deleteReport(user, readPathId((await params).id));
  },
);
