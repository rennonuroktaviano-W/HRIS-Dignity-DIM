/// Kendala perangkat yang membuat absen belum bisa dilanjutkan.
enum DeviceProblem {
  locationDenied(
    'Izinkan akses lokasi',
    'Lokasi dipakai hanya saat kamu absen.',
  ),
  locationBlocked(
    'Aktifkan izin lokasi',
    'Izin lokasi diblokir. Buka pengaturan, lalu izinkan lokasi.',
    canOpenSettings: true,
  ),
  locationOff(
    'Nyalakan lokasi',
    'Lokasi di perangkatmu sedang mati.',
    canOpenSettings: true,
  ),
  locationMocked(
    'Matikan lokasi palsu',
    'Aplikasi lokasi palsu terdeteksi. Matikan dulu untuk absen.',
  ),
  locationUnavailable(
    'Lokasi belum ditemukan',
    'Pindah ke tempat yang lebih terbuka, lalu coba lagi.',
  ),
  cameraDenied(
    'Aktifkan izin kamera',
    'Kamera dipakai hanya untuk selfie saat kamu absen.',
    canOpenSettings: true,
  ),
  cameraUnavailable(
    'Kamera belum bisa dipakai',
    'Tutup aplikasi lain yang memakai kamera, lalu coba lagi.',
  );

  const DeviceProblem(
    this.title,
    this.description, {
    this.canOpenSettings = false,
  });

  final String title;
  final String description;
  final bool canOpenSettings;
}

class DeviceException implements Exception {
  const DeviceException(this.problem);

  final DeviceProblem problem;

  @override
  String toString() => 'DeviceException: ${problem.name}';
}
