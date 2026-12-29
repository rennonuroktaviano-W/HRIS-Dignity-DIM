import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:hris_dignity_dim/core/config/app_config.dart';

void main() {
  test('nomor versi sama di aplikasi, pubspec, dan web admin', () {
    final pubspec = File('pubspec.yaml').readAsStringSync();
    final web =
        jsonDecode(File('../web/package.json').readAsStringSync()) as Map;
    expect(
      RegExp(r'^version: ([\d.]+)\+', multiLine: true).firstMatch(pubspec)?[1],
      AppConfig.version,
    );
    expect(web['version'], AppConfig.version);
  });
}
