import 'package:flutter/material.dart';

/// Tema gelap monokrom berlapis kaca buram, dengan sedikit navy.
abstract final class AppColors {
  static const background = Color(0xFF0C0E13);

  /// Abu penuh untuk jendela pesan dan kartu yang bertumpuk.
  static const surface = Color(0xFF272B34);
  static const slate = Color(0xFF3B414D);

  /// Abu tembus cahaya untuk isian, bagian kecil, dan garis tepi kaca.
  static const field = Color(0x1FE3E8F2);
  static const segment = Color(0x33E3E8F2);
  static const glassEdge = Color(0x2EFFFFFF);

  static const text = Color(0xFFF4F6FB);
  static const muted = Color(0xFFBEC5D3);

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
  static const neutral = Color(0xFFE1E5EE);
  static const neutralSoft = segment;
}
