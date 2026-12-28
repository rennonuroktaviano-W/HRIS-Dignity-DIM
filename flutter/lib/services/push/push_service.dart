import 'push_device.dart' if (dart.library.js_interop) 'push_web.dart';

/// Izin notifikasi di perangkat ini.
enum PushPermission {
  /// Tidak didukung, jadi tidak perlu ditawarkan.
  unavailable,

  /// Di iPhone, aplikasinya harus dipasang ke layar utama dulu.
  needsInstall,

  /// Belum pernah ditanya.
  ask,

  /// Ditolak. Hanya bisa dibuka lagi dari pengaturan HP atau browser.
  blocked,
  granted,
}

/// Notifikasi yang tetap masuk saat aplikasi ditutup.
abstract interface class PushService {
  factory PushService() = PlatformPush;

  /// Nama jenis perangkat di server.
  String get kind;

  /// Dipanggil setelah login, sebelum [permission] dibaca.
  Future<void> prepare();

  PushPermission get permission;

  /// Meminta izin kalau belum ada, lalu mendaftarkan perangkat memakai [key]
  /// dari server. Hasilnya data perangkat, atau kosong kalau tidak diizinkan.
  Future<Map<String, Object?>?> subscribe(String key);

  /// Dipanggil saat notifikasi datang, dan saat diketuk pengguna.
  void listen({
    required void Function() onReceived,
    required void Function() onOpened,
  });
}
