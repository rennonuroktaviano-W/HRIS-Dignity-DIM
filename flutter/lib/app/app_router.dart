import 'package:flutter/material.dart';

import '../features/home/presentation/home_page.dart';
import 'theme_controller.dart';

abstract final class AppRoutes {
  static const home = '/';
}

class AppRouter {
  const AppRouter(this.themeController);

  final ThemeController themeController;

  Map<String, WidgetBuilder> get routes => {
    AppRoutes.home: (context) => HomePage(
      onToggleTheme: () => themeController.toggle(Theme.of(context).brightness),
    ),
  };
}
