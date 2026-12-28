import 'package:flutter/material.dart';

/// Pilihan warna perusahaan. Namanya sama dengan yang disimpan server.
enum BrandTheme {
  daun(
    deep: Color(0xFF0C4A3E),
    primary: Color(0xFF0F6B57),
    highlight: Color(0xFFC9F26B),
    highlightSoft: Color(0xFFEDF9D2),
    background: Color(0xFFF2F6F3),
    tint: Color(0xFFE3EEE8),
    line: Color(0xFFDAE6E0),
    onDeep: Color(0xFFB9D3CA),
    deepLight: Color(0xFF1D5C4F),
  ),
  laut(
    deep: Color(0xFF12306B),
    primary: Color(0xFF1F57C3),
    highlight: Color(0xFF9BE8F8),
    highlightSoft: Color(0xFFE1F7FC),
    background: Color(0xFFF2F5FB),
    tint: Color(0xFFE2EAF7),
    line: Color(0xFFD8E1F0),
    onDeep: Color(0xFFBCCBEA),
    deepLight: Color(0xFF25457F),
  ),
  bata(
    deep: Color(0xFF6E2130),
    primary: Color(0xFFB0344A),
    highlight: Color(0xFFFFC48C),
    highlightSoft: Color(0xFFFFEDDD),
    background: Color(0xFFFAF5F4),
    tint: Color(0xFFF5E5E3),
    line: Color(0xFFEEDAD8),
    onDeep: Color(0xFFEBC5C8),
    deepLight: Color(0xFF833443),
  ),
  anggur(
    deep: Color(0xFF40276B),
    primary: Color(0xFF6B3FC0),
    highlight: Color(0xFFFFBEE3),
    highlightSoft: Color(0xFFFFEAF6),
    background: Color(0xFFF6F4FB),
    tint: Color(0xFFEBE5F7),
    line: Color(0xFFE1DAF0),
    onDeep: Color(0xFFD0C2EC),
    deepLight: Color(0xFF533A80),
  ),
  arang(
    deep: Color(0xFF22272E),
    primary: Color(0xFF48525F),
    highlight: Color(0xFFFFD84D),
    highlightSoft: Color(0xFFFFF4CC),
    background: Color(0xFFF5F6F7),
    tint: Color(0xFFE7EAED),
    line: Color(0xFFDDE1E5),
    onDeep: Color(0xFFC3CAD2),
    deepLight: Color(0xFF38404A),
  );

  const BrandTheme({
    required this.deep,
    required this.primary,
    required this.highlight,
    required this.highlightSoft,
    required this.background,
    required this.tint,
    required this.line,
    required this.onDeep,
    required this.deepLight,
  });

  final Color deep;
  final Color primary;
  final Color highlight;
  final Color highlightSoft;
  final Color background;
  final Color tint;
  final Color line;
  final Color onDeep;
  final Color deepLight;

  /// Nama yang belum dikenal memakai warna bawaan.
  static BrandTheme fromName(String? name) =>
      values.asNameMap()[name] ?? BrandTheme.daun;
}

/// Warna aplikasi. Warna perusahaan mengikuti [brand], sisanya tetap.
abstract final class AppColors {
  /// Diganti saat login, sesuai pilihan HR.
  static BrandTheme brand = BrandTheme.daun;

  /// Kartu utama dan tombol utama.
  static Color get deep => brand.deep;

  /// Bidang di atas [deep], misalnya jalur geser.
  static Color get deepLight => brand.deepLight;

  /// Tulisan pendamping di atas [deep].
  static Color get onDeep => brand.onDeep;

  static Color get primary => brand.primary;

  /// Penanda hal terpenting di layar. Isinya memakai [text].
  static Color get highlight => brand.highlight;
  static Color get highlightSoft => brand.highlightSoft;

  static Color get background => brand.background;
  static Color get tint => brand.tint;
  static Color get line => brand.line;

  static const surface = Colors.white;
  static const text = Color(0xFF14211D);
  static const muted = Color(0xFF55635E);

  static const success = Color(0xFF0B5A36);
  static const successSoft = Color(0xFFD5F2DE);
  static const warning = Color(0xFF6B4200);
  static const warningSoft = Color(0xFFFFE9C2);
  static const danger = Color(0xFF8F2416);
  static const dangerSoft = Color(0xFFFFDFDA);
  static const info = Color(0xFF1D4488);
  static const infoSoft = Color(0xFFDDE9FF);
  static const like = Color(0xFFD8344F);

  /// Penanda hal baru. Tulisan di atasnya putih.
  static const badge = Color(0xFFC9302B);
}

/// Pasangan warna untuk label status dan ikon.
enum Tone {
  neutral,
  highlight,
  success,
  warning,
  danger,
  info;

  Color get background => switch (this) {
    neutral => AppColors.tint,
    highlight => AppColors.highlight,
    success => AppColors.successSoft,
    warning => AppColors.warningSoft,
    danger => AppColors.dangerSoft,
    info => AppColors.infoSoft,
  };

  Color get foreground => switch (this) {
    neutral => AppColors.deep,
    highlight => AppColors.text,
    success => AppColors.success,
    warning => AppColors.warning,
    danger => AppColors.danger,
    info => AppColors.info,
  };
}
