import { choice, handle, invalid, readJson } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import {
  listNotifications,
  NOTIFICATION_TYPES,
  readNotifications,
} from "@/lib/server/notifications";

/** Tanpa `types`, semua notifikasi ditandai sudah dibaca. */
export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const { types } = await readJson(request);
  if (types !== undefined && !Array.isArray(types)) {
    throw invalid("Jenis notifikasi tidak dikenal");
  }
  await readNotifications(
    user,
    types?.map((type) =>
      choice(type, NOTIFICATION_TYPES, "Jenis notifikasi tidak dikenal"),
    ),
  );
  return listNotifications(user);
});
