import 'dart:async';
import 'dart:io';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';

import 'push_service.dart';

/// Notifikasi Android lewat Firebase. Perangkat lain belum didukung.
class PlatformPush implements PushService {
  PushPermission _permission = PushPermission.unavailable;
  final _installation = Completer<String>();
  void Function()? _onReceived;
  void Function()? _onOpened;

  @override
  String get kind => 'android';

  @override
  PushPermission get permission => _permission;

  @override
  Future<void> prepare() async {
    if (!Platform.isAndroid) return;
    try {
      if (Firebase.apps.isEmpty) {
        await Firebase.initializeApp();
        await _attach();
      }
      final settings = await FirebaseMessaging.instance
          .getNotificationSettings();
      // Android tidak membedakan belum ditanya dan ditolak.
      if (_isAllowed(settings)) {
        _permission = PushPermission.granted;
      } else if (_permission != PushPermission.blocked) {
        _permission = PushPermission.ask;
      }
    } on Object {
      // APK dibangun tanpa data Firebase, atau HP tanpa layanan Google.
    }
  }

  @override
  Future<Map<String, Object?>?> subscribe(String key) async {
    final messaging = FirebaseMessaging.instance;
    if (!_isAllowed(await messaging.requestPermission())) {
      _permission = PushPermission.blocked;
      return null;
    }
    _permission = PushPermission.granted;
    await messaging.register();
    return {'kind': kind, 'endpoint': await _installation.future};
  }

  @override
  void listen({
    required void Function() onReceived,
    required void Function() onOpened,
  }) {
    _onReceived = onReceived;
    _onOpened = onOpened;
  }

  Future<void> _attach() async {
    FirebaseMessaging.instance.onRegistered.listen((id) {
      if (!_installation.isCompleted) _installation.complete(id);
    });
    FirebaseMessaging.onMessage.listen((_) => _onReceived?.call());
    FirebaseMessaging.onMessageOpenedApp.listen((_) => _onOpened?.call());
    // Dibuka dari notifikasi saat aplikasinya tertutup.
    if (await FirebaseMessaging.instance.getInitialMessage() != null) {
      _onOpened?.call();
    }
  }

  bool _isAllowed(NotificationSettings settings) =>
      settings.authorizationStatus == AuthorizationStatus.authorized;
}
