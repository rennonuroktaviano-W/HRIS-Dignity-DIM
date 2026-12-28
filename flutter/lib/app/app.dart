import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import '../core/config/app_config.dart';
import '../core/theme/app_theme.dart';
import '../features/auth/presentation/login_page.dart';
import 'app_routes.dart';
import 'app_state.dart';
import 'start_page.dart';

class HrisApp extends StatefulWidget {
  const HrisApp({this.buildState, super.key});

  /// Pengganti state bawaan untuk pengujian.
  final AppState Function()? buildState;

  @override
  State<HrisApp> createState() => _HrisAppState();
}

class _HrisAppState extends State<HrisApp> {
  final _navigatorKey = GlobalKey<NavigatorState>();
  late final _state = (widget.buildState?.call() ?? AppState())
    ..onSessionEnded = _openLogin;

  void _openLogin() => _navigatorKey.currentState?.pushAndRemoveUntil(
    AppRoutes.slide<void>(
      const LoginPage(notice: 'Sesi berakhir. Silakan masuk lagi.'),
    ),
    (_) => false,
  );

  @override
  void dispose() {
    _state.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppStateScope(
      state: _state,
      child: ValueListenableBuilder(
        valueListenable: _state.brand,
        builder: (_, brand, _) => MaterialApp(
          navigatorKey: _navigatorKey,
          title: AppConfig.appName,
          debugShowCheckedModeBanner: false,
          theme: AppTheme.of(brand),
          locale: const Locale('id'),
          supportedLocales: const [Locale('id')],
          localizationsDelegates: GlobalMaterialLocalizations.delegates,
          // Di layar lebar, aplikasi tetap selebar HP dan berada di tengah.
          builder: (context, child) => ColoredBox(
            color: brand.tint,
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 480),
                child: ClipRect(child: child),
              ),
            ),
          ),
          home: const StartPage(),
        ),
      ),
    );
  }
}
