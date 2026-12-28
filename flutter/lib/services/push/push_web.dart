import 'dart:convert';
import 'dart:js_interop';

import 'push_service.dart';

@JS('dignityPush')
external _Push? get _push;

/// Fungsi di `web/push.js`.
extension type _Push(JSObject _) implements JSObject {
  external String permission();
  external JSPromise<JSString> subscribe(String key);
  external void listen(JSFunction callback);
}

/// Notifikasi browser, termasuk aplikasi yang dipasang dari Safari di iPhone.
class PlatformPush implements PushService {
  const PlatformPush();

  @override
  String get kind => 'web';

  @override
  Future<void> prepare() async {}

  @override
  PushPermission get permission => switch (_push?.permission()) {
    'granted' => PushPermission.granted,
    'denied' => PushPermission.blocked,
    'default' => PushPermission.ask,
    'install' => PushPermission.needsInstall,
    _ => PushPermission.unavailable,
  };

  @override
  Future<Map<String, Object?>?> subscribe(String key) async {
    final push = _push;
    if (push == null) return null;
    final device = (await push.subscribe(key).toDart).toDart;
    return device.isEmpty
        ? null
        : (jsonDecode(device) as Map).cast<String, Object?>();
  }

  @override
  void listen({
    required void Function() onReceived,
    required void Function() onOpened,
  }) => _push?.listen(
    ((String event) => event == 'opened' ? onOpened() : onReceived()).toJS,
  );
}
