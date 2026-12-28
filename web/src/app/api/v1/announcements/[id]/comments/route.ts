import { addComment, listComments } from "@/lib/server/announcement-social";
import { handle, number, readJson } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";

type Context = RouteContext<"/api/v1/announcements/[id]/comments">;

const readId = (value: string) =>
  number(value, "Data tidak dikenal", 1, 4294967295);

export const GET = handle<Context>(async (request, { params }) => {
  const user = await authenticate(request);
  const before = new URL(request.url).searchParams.get("before");
  return listComments(
    user,
    readId((await params).id),
    before === null ? null : readId(before),
  );
});

export const POST = handle<Context>(async (request, { params }) => {
  const user = await authenticate(request);
  const { body } = await readJson(request);
  return addComment(user, readId((await params).id), body);
});
