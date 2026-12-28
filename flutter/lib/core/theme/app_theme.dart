import 'package:flutter/material.dart';

import 'app_colors.dart';

abstract final class AppTheme {
  static const _font = 'Plus Jakarta Sans';

  static ThemeData of(BrandTheme brand) => ThemeData(
    fontFamily: _font,
    scaffoldBackgroundColor: brand.background,
    colorScheme: ColorScheme.fromSeed(
      seedColor: brand.primary,
      primary: brand.deep,
      onPrimary: Colors.white,
      surface: brand.background,
      surfaceContainerLow: AppColors.surface,
      surfaceContainerHigh: AppColors.surface,
      onSurface: AppColors.text,
      onSurfaceVariant: AppColors.muted,
      error: AppColors.danger,
      onError: Colors.white,
    ),
    dialogTheme: DialogThemeData(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
      titleTextStyle: AppText.title.copyWith(
        fontSize: 22,
        color: AppColors.text,
      ),
      contentTextStyle: const TextStyle(
        fontFamily: _font,
        fontSize: 15,
        height: 1.5,
        color: AppColors.muted,
      ),
    ),
    textButtonTheme: const TextButtonThemeData(
      style: ButtonStyle(foregroundBuilder: _shrinkOnPress),
    ),
    iconButtonTheme: const IconButtonThemeData(
      style: ButtonStyle(foregroundBuilder: _shrinkOnPress),
    ),
    snackBarTheme: SnackBarThemeData(
      backgroundColor: AppColors.text,
      contentTextStyle: const TextStyle(
        fontFamily: _font,
        fontSize: 14,
        height: 1.45,
        color: Colors.white,
      ),
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
    ),
  );

  /// Tombol kecil di seluruh aplikasi ikut memantul saat ditekan.
  static Widget _shrinkOnPress(
    BuildContext context,
    Set<WidgetState> states,
    Widget? child,
  ) {
    final isPressed = states.contains(WidgetState.pressed);
    return AnimatedScale(
      scale: isPressed && !MediaQuery.disableAnimationsOf(context) ? 0.86 : 1,
      duration: Duration(milliseconds: isPressed ? 90 : 420),
      curve: isPressed ? Curves.easeOut : Curves.easeOutBack,
      child: child,
    );
  }
}

abstract final class AppText {
  /// Huruf untuk judul, jam, dan angka besar.
  static const headingFont = 'Bricolage Grotesque';

  static const title = TextStyle(
    fontFamily: headingFont,
    fontSize: 30,
    height: 1.2,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.3,
  );
  static const display = TextStyle(
    fontFamily: headingFont,
    fontSize: 42,
    height: 1.12,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.6,
  );
  static const section = TextStyle(
    fontFamily: headingFont,
    fontSize: 19,
    height: 1.3,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
  );
  static const item = TextStyle(
    fontSize: 15,
    height: 1.4,
    fontWeight: FontWeight.w600,
  );
  static const caption = TextStyle(
    fontSize: 13,
    height: 1.45,
    fontWeight: FontWeight.w500,
    color: AppColors.muted,
  );
}
