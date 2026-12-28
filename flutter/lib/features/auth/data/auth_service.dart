import '../../../core/config/app_config.dart';

enum LoginResult { success, invalid, unavailable }

class AuthService {
  const AuthService({this.isDemo = AppConfig.isDemo});

  /// Password khusus untuk melihat tampilan login gagal di mode contoh.
  static const demoWrongPassword = 'salah';

  final bool isDemo;

  /// Mode contoh menerima data apa saja dan tidak mengirim apa pun.
  Future<LoginResult> login({
    required String companyCode,
    required String name,
    required String password,
  }) async {
    if (!isDemo) return LoginResult.unavailable;
    return password == demoWrongPassword
        ? LoginResult.invalid
        : LoginResult.success;
  }
}
