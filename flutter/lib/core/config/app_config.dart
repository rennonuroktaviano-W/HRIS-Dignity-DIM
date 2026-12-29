abstract final class AppConfig {
  static const appName = 'Dignity HRIS';

  /// Sama dengan `version` di pubspec.yaml, lihat `docs/versi.md`.
  static const version = '2.6.0';

  /// Server lain dipilih melalui `--dart-define=API_BASE_URL=...`.
  static const apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://hris.mabdeswa.co.id/api/v1',
  );

  /// Data contoh hanya tampil kalau diminta lewat `--dart-define=DEMO=true`.
  static const isDemo = bool.fromEnvironment('DEMO');
}
