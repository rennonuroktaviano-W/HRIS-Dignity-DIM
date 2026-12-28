import { handle, readJson } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import {
  pushOptions,
  removeDevice,
  saveDevice,
} from "@/lib/server/push/devices";

export const GET = handle(async (request) => {
  await authenticate(request);
  return pushOptions();
});

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  await saveDevice(user, await readJson(request));
});

export const DELETE = handle(async (request) => {
  await removeDevice(await authenticate(request));
});
