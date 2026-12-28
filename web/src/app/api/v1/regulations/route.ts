import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listRegulations, regulationLink } from "@/lib/server/regulations";

export const GET = handle(async (request) => {
  const user = await authenticate(request);
  const regulations = await listRegulations(user);
  return {
    regulations: regulations.map((regulation) => ({
      ...regulation,
      file: regulationLink(user, regulation.id),
    })),
  };
});
