import { readPathId } from "@/lib/server/admin/id";
import { choice, handle, readJson, text } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { reportVisit } from "@/lib/server/visits";

export const POST = handle<RouteContext<"/api/v1/visits/[id]">>(
  async (request, { params }) => {
    const user = await authenticate(request);
    const id = readPathId((await params).id);
    const body = await readJson(request);
    const status = choice(
      body.status,
      ["done", "cancelled"] as const,
      "Hasil kunjungan tidak dikenal",
    );
    return reportVisit(user, id, {
      status,
      result: text(
        body.result,
        status === "done" ? "Isi hasil kunjungan" : "Isi alasan batal",
        1000,
      ),
    });
  },
);
