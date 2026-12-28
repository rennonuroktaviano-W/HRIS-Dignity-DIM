import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Potongan huruf D dari logo sebagai hiasan.
class LogoArc extends StatelessWidget {
  const LogoArc({
    required this.width,
    this.swoosh = AppColors.silver,
    this.stem = AppColors.navyBright,
    this.bowl = AppColors.navyLight,
    this.blur = 0,
    super.key,
  });

  final double width;
  final Color swoosh;
  final Color stem;
  final Color bowl;

  /// Lebar kabur, supaya lengkung terlihat seperti di balik kaca.
  final double blur;

  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: CustomPaint(
      size: Size(width, width * 218 / 252),
      painter: _LogoArcPainter(swoosh, stem, bowl, blur),
    ),
  );
}

class _LogoArcPainter extends CustomPainter {
  const _LogoArcPainter(this.swoosh, this.stem, this.bowl, this.blur);

  final Color swoosh;
  final Color stem;
  final Color bowl;
  final double blur;

  static final _swooshPath = Path()
    ..moveTo(42, 2)
    ..lineTo(120, 2)
    ..quadraticBezierTo(190, 5, 203, 84)
    ..quadraticBezierTo(170, 35, 30, 56)
    ..close();
  static final _stemPath = Path()
    ..moveTo(30, 62)
    ..quadraticBezierTo(55, 56, 87, 56)
    ..lineTo(64, 183)
    ..quadraticBezierTo(25, 186, 0, 215)
    ..close();
  static final _bowlPath = Path()
    ..moveTo(155, 1)
    ..quadraticBezierTo(252, 0, 252, 90)
    ..quadraticBezierTo(248, 215, 130, 218)
    ..lineTo(0, 215)
    ..quadraticBezierTo(25, 186, 64, 184)
    ..lineTo(130, 183)
    ..quadraticBezierTo(205, 175, 210, 85)
    ..quadraticBezierTo(205, 30, 155, 1)
    ..close();

  @override
  void paint(Canvas canvas, Size size) {
    final scale = size.width / 252;
    canvas.scale(scale);
    for (final (path, color) in [
      (_swooshPath, swoosh),
      (_stemPath, stem),
      (_bowlPath, bowl),
    ]) {
      final paint = Paint()..color = color;
      if (blur > 0) {
        paint.maskFilter = MaskFilter.blur(BlurStyle.normal, blur / scale);
      }
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(_LogoArcPainter old) =>
      old.swoosh != swoosh ||
      old.stem != stem ||
      old.bowl != bowl ||
      old.blur != blur;
}
