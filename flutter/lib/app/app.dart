import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import '../core/config/app_config.dart';
import '../core/theme/app_colors.dart';
import '../core/theme/app_theme.dart';
import '../features/auth/presentation/login_page.dart';
import 'app_state.dart';

class HrisApp extends StatefulWidget {
  const HrisApp({this.buildState, super.key});

  /// Pengganti state bawaan untuk pengujian.
  final AppState Function()? buildState;

  @override
  State<HrisApp> createState() => _HrisAppState();
}

class _HrisAppState extends State<HrisApp> {
  late final _state = widget.buildState?.call() ?? AppState();

  @override
  void dispose() {
    _state.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppStateScope(
      state: _state,
      child: MaterialApp(
        title: AppConfig.appName,
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light,
        locale: const Locale('id'),
        supportedLocales: const [Locale('id')],
        localizationsDelegates: GlobalMaterialLocalizations.delegates,
        // Di layar lebar, aplikasi tetap selebar HP dan berada di tengah.
        builder: (context, child) => ColoredBox(
          color: AppColors.pale,
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 480),
              child: ClipRect(child: child),
            ),
          ),
        ),
        home: const LoginPage(),
      ),
    );
  }
}
