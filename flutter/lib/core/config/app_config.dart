abstract final class AppConfig {
  static const appName = 'Dignity HRIS';

  /// Sama dengan `version` di pubspec.yaml, lihat `docs/versi.md`.
  static const version = '2.4.0';

  /// Diisi melalui `--dart-define=API_BASE_URL=...`.
  static const apiBaseUrl = String.fromEnvironment('API_BASE_URL');

  /// Selama alamat API kosong, aplikasi memakai data contoh.
  static const isDemo = apiBaseUrl == '';
}
