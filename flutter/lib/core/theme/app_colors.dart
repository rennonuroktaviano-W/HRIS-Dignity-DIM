import 'package:flutter/material.dart';

/// Tema gelap monokrom dengan sedikit navy.
abstract final class AppColors {
  /// Latar halaman, lalu kartu, isian, dan garis yang makin terang.
  static const background = Color(0xFF0A0D14);
  static const surface = Color(0xFF151A24);
  static const field = Color(0xFF222938);
  static const segment = Color(0xFF2A3242);

  static const text = Color(0xFFF4F6FB);
  static const muted = Color(0xFFA4ADBF);

  /// Tombol dan pilihan aktif. Isinya memakai [ink].
  static const accent = text;
  static const ink = background;

  static const silver = Color(0xFFC3CAD8);
  static const steel = Color(0xFF7E8AA3);

  static const navy = Color(0xFF14264F);
  static const navySoft = Color(0xFF19233D);
  static const navyLight = Color(0xFF1F3869);
  static const navyBright = Color(0xFF2F5099);

  static const success = Color(0xFF7FDDB8);
  static const successSoft = Color(0xFF12332A);
  static const successSolid = Color(0xFF187A5C);
  static const warning = Color(0xFFFFCF85);
  static const warningSoft = Color(0xFF3A2B12);
  static const danger = Color(0xFFFF9A93);
  static const dangerSoft = Color(0xFF3F1A1C);
  static const like = Color(0xFFFF5F7E);
  static const likeSoft = Color(0xFF3D1824);
  static const neutral = silver;
  static const neutralSoft = segment;
}
