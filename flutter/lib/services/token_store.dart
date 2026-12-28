import 'package:flutter/services.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Penyimpanan token agar pengguna tidak perlu login setiap membuka aplikasi.
abstract interface class TokenStore {
  Future<String?> read();
  Future<void> write(String token);
  Future<void> clear();
}

class SecureTokenStore implements TokenStore {
  const SecureTokenStore();

  static const _key = 'token';
  static const _storage = FlutterSecureStorage();

  // Kalau penyimpanan perangkat gagal, pengguna cukup login lagi.
  @override
  Future<String?> read() =>
      _ignoreFailure<String?>(() => _storage.read(key: _key));

  @override
  Future<void> write(String token) =>
      _ignoreFailure(() => _storage.write(key: _key, value: token));

  @override
  Future<void> clear() => _ignoreFailure(() => _storage.delete(key: _key));

  Future<T?> _ignoreFailure<T>(Future<T> Function() action) async {
    try {
      return await action();
    } on PlatformException {
      return null;
    } on MissingPluginException {
      return null;
    } on Error {
      // Browser melempar kesalahan JavaScript di luar alamat aman.
      return null;
    }
  }
}
