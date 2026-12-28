import { readPathId } from "@/lib/server/admin/id";
import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { deleteOwnDocument } from "@/lib/server/documents";

export const DELETE = handle<RouteContext<"/api/v1/documents/[id]">>(
  async (request, { params }) =>
    deleteOwnDocument(
      await authenticate(request),
      readPathId((await params).id),
    ),
);
