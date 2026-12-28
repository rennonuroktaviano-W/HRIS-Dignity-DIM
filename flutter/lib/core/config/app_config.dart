abstract final class AppConfig {
  static const appName = 'HRIS Dignity DIM';

  /// Diisi melalui `--dart-define=API_BASE_URL=...`.
  static const apiBaseUrl = String.fromEnvironment('API_BASE_URL');
}
