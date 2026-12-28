const MINUTE = 60_000;

/** Pengumuman terjadwal diberitahukan walaupun tidak ada yang membuka web. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { notifyPublished } = await import("./lib/server/notifications");
    setInterval(() => {
      notifyPublished().catch((error) =>
        console.error("Pengumuman belum diberitahukan", error),
      );
    }, MINUTE).unref();
  }
}
