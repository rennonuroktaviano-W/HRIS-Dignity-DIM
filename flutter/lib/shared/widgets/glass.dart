import 'dart:ui';

import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Latar halaman dengan cahaya abu dan navy, supaya kaca di atasnya terlihat.
class GlassBackdrop extends StatelessWidget {
  const GlassBackdrop({
    required this.child,
    this.color = AppColors.background,
    super.key,
  });

  final Widget child;
  final Color color;

  @override
  Widget build(BuildContext context) => Stack(
    fit: StackFit.expand,
    children: [
      RepaintBoundary(child: CustomPaint(painter: _BackdropPainter(color))),
      child,
    ],
  );
}

class _BackdropPainter extends CustomPainter {
  const _BackdropPainter(this.color);

  final Color color;

  static const _lights = [
    (Alignment(1.1, -0.95), 1.2, Color(0xFF444A57)),
    (Alignment(-1.2, 0.05), 1.0, Color(0xFF212B42)),
    (Alignment(1.0, 0.95), 1.1, Color(0xFF3A3F4B)),
  ];

  @override
  void paint(Canvas canvas, Size size) {
    final area = Offset.zero & size;
    canvas.drawRect(area, Paint()..color = color);
    for (final (center, radius, light) in _lights) {
      final gradient = RadialGradient(
        center: center,
        radius: radius,
        colors: [light, light.withValues(alpha: 0)],
      );
      canvas.drawRect(area, Paint()..shader = gradient.createShader(area));
    }
  }

  @override
  bool shouldRepaint(_BackdropPainter oldDelegate) =>
      oldDelegate.color != color;
}

/// Mengaburkan apa pun yang berada di belakang [child].
///
/// Cukup berat, jadi hanya untuk panel besar dan menu bawah.
class GlassBlur extends StatelessWidget {
  const GlassBlur({required this.child, super.key});

  final Widget child;

  @override
  Widget build(BuildContext context) => BackdropFilter(
    filter: ImageFilter.blur(sigmaX: 22, sigmaY: 22),
    child: child,
  );
}

/// Lapisan kaca buram: abu tembus cahaya dengan tepi terang di atas.
abstract final class GlassPaint {
  static const _fill = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0x38E3E8F2), Color(0x17E3E8F2)],
  );
  static const _edge = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0x66FFFFFF), Color(0x14FFFFFF), Color(0x2EFFFFFF)],
  );

  static Paint fill(Rect area) => Paint()..shader = _fill.createShader(area);

  static Paint edge(Rect area) => Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = 1
    ..shader = _edge.createShader(area);
}

/// Kartu kaca buram yang dipakai di seluruh aplikasi.
class GlassCard extends StatelessWidget {
  const GlassCard({
    required this.child,
    this.radius = const BorderRadius.all(Radius.circular(20)),
    this.color,
    this.onTap,
    super.key,
  });

  final Widget child;
  final BorderRadius radius;

  /// Mengganti kaca dengan warna penuh, misalnya untuk pilihan aktif.
  final Color? color;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => CustomPaint(
    painter: _GlassPainter(radius, color),
    child: Material(
      type: MaterialType.transparency,
      borderRadius: radius,
      clipBehavior: Clip.antiAlias,
      child: onTap == null ? child : InkWell(onTap: onTap, child: child),
    ),
  );
}

class _GlassPainter extends CustomPainter {
  const _GlassPainter(this.radius, this.color);

  final BorderRadius radius;
  final Color? color;

  @override
  void paint(Canvas canvas, Size size) {
    final area = Offset.zero & size;
    if (color case final color?) {
      canvas.drawRRect(radius.toRRect(area), Paint()..color = color);
      return;
    }
    canvas
      ..drawRRect(radius.toRRect(area), GlassPaint.fill(area))
      ..drawRRect(radius.toRRect(area).deflate(0.5), GlassPaint.edge(area));
  }

  @override
  bool shouldRepaint(_GlassPainter oldDelegate) =>
      oldDelegate.radius != radius || oldDelegate.color != color;
}
