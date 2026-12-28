import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listRegulations } from "@/lib/server/regulations";
import { fileLink } from "@/lib/server/signed-link";

export const GET = handle(async (request) => {
  const user = await authenticate(request);
  const regulations = await listRegulations(user);
  return {
    regulations: regulations.map((regulation) => ({
      ...regulation,
      file:
        regulation.size === null
          ? null
          : fileLink(user, "regulations", regulation.id),
    })),
  };
});
