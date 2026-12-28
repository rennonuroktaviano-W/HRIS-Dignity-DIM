import 'package:flutter/material.dart';

import '../../core/config/app_config.dart';

/// Logo aplikasi di atas kotak putih, supaya tulisan birunya tetap terbaca.
class AppLogo extends StatelessWidget {
  const AppLogo({this.width = 148, super.key});

  final double width;

  @override
  Widget build(BuildContext context) => Container(
    padding: EdgeInsets.symmetric(
      horizontal: width * 0.11,
      vertical: width * 0.08,
    ),
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(width * 0.14),
    ),
    child: Image.asset(
      'assets/images/logo.png',
      width: width,
      semanticLabel: AppConfig.appName,
    ),
  );
}
