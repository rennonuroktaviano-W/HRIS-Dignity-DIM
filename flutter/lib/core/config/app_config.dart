import 'package:flutter/foundation.dart' show kReleaseMode;

abstract final class AppConfig {
  static const appName = 'Dignity HRIS';

  /// Sama dengan `version` di pubspec.yaml, lihat `docs/versi.md`.
  static const version = '2.4.1';

  static const _givenUrl = String.fromEnvironment('API_BASE_URL');

  /// Diisi melalui `--dart-define=API_BASE_URL=...`. Versi rilis yang lupa
  /// mengisinya memakai server asli, supaya tidak pernah berisi data contoh.
  static const apiBaseUrl = _givenUrl == '' && kReleaseMode
      ? 'https://hris.mabdeswa.co.id/api/v1'
      : _givenUrl;

  /// Selama alamat API kosong, aplikasi memakai data contoh.
  static const isDemo = apiBaseUrl == '';
}
