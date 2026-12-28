import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';

/// Lingkaran dan hati kecil yang menyebar sekali dari tengah.
class HeartBurst extends StatelessWidget {
  const HeartBurst({required this.animation, required this.radius, super.key});

  final Animation<double> animation;
  final double radius;

  @override
  Widget build(BuildContext context) =>
      IgnorePointer(child: CustomPaint(painter: _Painter(animation, radius)));
}

class _Painter extends CustomPainter {
  _Painter(this.animation, this.radius) : super(repaint: animation);

  static const _count = 9;
  static final _colors = [
    AppColors.like,
    AppColors.highlight,
    AppColors.primary,
  ];

  /// Hati berukuran 1 dengan titik tengah di nol.
  static final _heart = Path()
    ..moveTo(0, 0.45)
    ..cubicTo(-0.75, -0.05, -0.5, -0.55, -0.2, -0.45)
    ..cubicTo(-0.08, -0.42, 0, -0.3, 0, -0.22)
    ..cubicTo(0, -0.3, 0.08, -0.42, 0.2, -0.45)
    ..cubicTo(0.5, -0.55, 0.75, -0.05, 0, 0.45)
    ..close();

  final Animation<double> animation;
  final double radius;

  @override
  void paint(Canvas canvas, Size size) {
    final t = animation.value;
    if (t <= 0 || t >= 1) return;
    final center = size.center(Offset.zero);
    final ring = Curves.easeOut.transform((t / 0.6).clamp(0, 1));
    if (ring < 1) {
      canvas.drawCircle(
        center,
        radius * 0.8 * ring,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = radius * 0.2 * (1 - ring)
          ..color = AppColors.like.withValues(alpha: 0.6 * (1 - ring)),
      );
    }
    final spread = Curves.easeOutCubic.transform(t);
    final fade = 1 - Curves.easeIn.transform(t);
    for (var i = 0; i < _count; i++) {
      final isFar = i.isEven;
      final angle = i * 2 * math.pi / _count - math.pi / 2;
      final distance = radius * (isFar ? 1.0 : 0.72) * spread;
      canvas
        ..save()
        ..translate(
          center.dx + math.cos(angle) * distance,
          center.dy + math.sin(angle) * distance,
        )
        ..rotate((isFar ? 0.5 : -0.5) * t)
        ..scale(radius * (isFar ? 0.32 : 0.22) * fade)
        ..drawPath(_heart, Paint()..color = _colors[i % _colors.length])
        ..restore();
    }
  }

  @override
  bool shouldRepaint(_Painter oldDelegate) =>
      oldDelegate.animation != animation || oldDelegate.radius != radius;
}

/// Hati besar yang muncul sekali di atas isi pengumuman.
class BigHeart extends StatelessWidget {
  const BigHeart({required this.animation, super.key});

  final Animation<double> animation;

  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: AnimatedBuilder(
      animation: animation,
      builder: (_, child) {
        final t = animation.value;
        if (t <= 0 || t >= 1) return const SizedBox.shrink();
        final enter = Curves.easeOutBack.transform((t / 0.35).clamp(0, 1));
        final leave = Curves.easeIn.transform(((t - 0.6) / 0.4).clamp(0, 1));
        return Opacity(
          opacity: 1 - leave,
          child: Transform.translate(
            offset: Offset(0, -50 * leave),
            child: Transform.scale(scale: enter, child: child),
          ),
        );
      },
      child: Stack(
        alignment: Alignment.center,
        clipBehavior: Clip.none,
        children: [
          Positioned.fill(child: HeartBurst(animation: animation, radius: 110)),
          const Icon(Icons.favorite_rounded, size: 120, color: AppColors.like),
        ],
      ),
    ),
  );
}
