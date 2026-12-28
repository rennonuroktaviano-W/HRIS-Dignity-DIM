import 'package:flutter/material.dart';

import 'app_colors.dart';

abstract final class AppTheme {
  static final dark = ThemeData(
    fontFamily: 'Plus Jakarta Sans',
    scaffoldBackgroundColor: AppColors.background,
    colorScheme: ColorScheme.fromSeed(
      seedColor: AppColors.navyBright,
      brightness: Brightness.dark,
      primary: AppColors.accent,
      onPrimary: AppColors.ink,
      surface: AppColors.background,
      surfaceContainerLow: AppColors.surface,
      surfaceContainerHigh: AppColors.surface,
      onSurface: AppColors.text,
      onSurfaceVariant: AppColors.muted,
      error: AppColors.danger,
      onError: AppColors.ink,
    ),
    snackBarTheme: const SnackBarThemeData(
      backgroundColor: AppColors.segment,
      contentTextStyle: TextStyle(
        fontFamily: 'Plus Jakarta Sans',
        fontSize: 14,
        height: 1.45,
        color: AppColors.text,
      ),
      behavior: SnackBarBehavior.floating,
    ),
  );
}

abstract final class AppText {
  static const title = TextStyle(
    fontSize: 30,
    height: 1.25,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.75,
  );
  static const display = TextStyle(
    fontSize: 42,
    height: 1.12,
    fontWeight: FontWeight.w700,
    letterSpacing: -1.4,
  );
  static const section = TextStyle(
    fontSize: 17,
    height: 1.4,
    fontWeight: FontWeight.w700,
  );
  static const item = TextStyle(
    fontSize: 15,
    height: 1.4,
    fontWeight: FontWeight.w600,
  );
  static const caption = TextStyle(
    fontSize: 13,
    height: 1.45,
    color: AppColors.muted,
  );
}
