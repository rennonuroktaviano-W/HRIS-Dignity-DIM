import 'package:flutter/material.dart';

import '../../core/config/app_config.dart';

/// Logo aplikasi di atas kotak putih, supaya tulisan birunya tetap terbaca.
class AppLogo extends StatelessWidget {
  const AppLogo({super.key});

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(18),
    ),
    child: Image.asset(
      'assets/images/logo.png',
      width: 148,
      semanticLabel: AppConfig.appName,
    ),
  );
}
