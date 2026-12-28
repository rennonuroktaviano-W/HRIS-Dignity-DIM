import { handle, readJson } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { chooseAvatar } from "@/lib/server/pictures";

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  return chooseAvatar(user, (await readJson(request)).avatar);
});
