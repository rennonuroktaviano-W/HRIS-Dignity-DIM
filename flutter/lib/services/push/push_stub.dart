import 'push_service.dart';

/// Untuk perangkat yang belum mendukung notifikasi latar belakang.
class PlatformPush implements PushService {
  const PlatformPush();

  @override
  PushPermission get permission => PushPermission.unavailable;

  @override
  Future<Map<String, Object?>?> subscribe(String key) async => null;

  @override
  void listen({
    required void Function() onReceived,
    required void Function() onOpened,
  }) {}
}
