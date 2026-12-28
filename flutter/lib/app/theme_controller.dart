import 'package:flutter/material.dart';

/// Menyimpan pilihan tema selama aplikasi berjalan.
class ThemeController extends ValueNotifier<ThemeMode> {
  ThemeController() : super(ThemeMode.system);

  void toggle(Brightness current) {
    value = current == Brightness.dark ? ThemeMode.light : ThemeMode.dark;
  }
}
