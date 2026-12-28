// Pendaftaran notifikasi browser, dipakai lib/services/push/push_web.dart.
(() => {
  const isSupported =
    window.isSecureContext &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window;
  const isIos =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isInstalled =
    navigator.standalone === true ||
    matchMedia('(display-mode: standalone)').matches;

  const toBytes = (key) => {
    const base64 = key.replace(/-/g, '+').replace(/_/g, '/');
    return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  };
  const isSameKey = (subscription, key) => {
    const current = new Uint8Array(subscription.options.applicationServerKey);
    return (
      current.length === key.length &&
      current.every((byte, index) => byte === key[index])
    );
  };

  /** Browser baru bisa didaftarkan setelah service worker-nya aktif. */
  const activated = (registration) =>
    new Promise((resolve) => {
      const worker =
        registration.installing || registration.waiting || registration.active;
      const check = () => worker.state === 'activated' && resolve();
      worker.addEventListener('statechange', check);
      check();
    });

  window.dignityPush = {
    permission() {
      if (isSupported) return Notification.permission;
      return isIos && !isInstalled ? 'install' : 'unavailable';
    },

    async subscribe(publicKey) {
      if (!isSupported) return '';
      if ((await Notification.requestPermission()) !== 'granted') return '';
      const key = toBytes(publicKey);
      const registration = await navigator.serviceWorker.register(
        'push-sw.js',
        // Cakupan sendiri supaya halaman aplikasi tidak ikut diatur.
        { scope: 'push/' },
      );
      await activated(registration);
      let subscription = await registration.pushManager.getSubscription();
      if (subscription && !isSameKey(subscription, key)) {
        await subscription.unsubscribe();
        subscription = null;
      }
      subscription ??= await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: key,
      });
      const { endpoint, keys } = subscription.toJSON();
      return JSON.stringify({ endpoint, p256dh: keys.p256dh, auth: keys.auth });
    },

    listen(callback) {
      navigator.serviceWorker?.addEventListener('message', ({ data }) => {
        if (data?.dignity) callback(data.dignity);
      });
      navigator.serviceWorker?.startMessages();
      // Dibuka dari notifikasi saat aplikasinya tertutup.
      if (new URLSearchParams(location.search).has('notifikasi')) {
        history.replaceState(null, '', location.pathname + location.hash);
        callback('opened');
      }
    },
  };
})();
