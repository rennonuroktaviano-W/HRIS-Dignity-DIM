import { ApiError, handle } from "@/lib/server/api";
import { readPathId } from "@/lib/server/admin/id";
import { authenticate } from "@/lib/server/auth";
import { photoPath } from "@/lib/server/pictures";
import { uploadResponse } from "@/lib/server/uploads";

export const GET = handle<RouteContext<"/api/v1/photo/[id]">>(
  async (request, { params }) => {
    const user = await authenticate(request);
    const path = await photoPath(user, readPathId((await params).id));
    if (!path) throw new ApiError(404, "not_found", "Foto tidak ditemukan.");
    return uploadResponse(path);
  },
);
