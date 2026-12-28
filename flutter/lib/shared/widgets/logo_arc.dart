import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Potongan huruf D dari logo sebagai hiasan.
class LogoArc extends StatelessWidget {
  const LogoArc({
    required this.width,
    this.swoosh = AppColors.silver,
    this.stem = AppColors.navyBright,
    this.bowl = AppColors.navyLight,
    super.key,
  });

  final double width;
  final Color swoosh;
  final Color stem;
  final Color bowl;

  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: CustomPaint(
      size: Size(width, width * 218 / 252),
      painter: _LogoArcPainter(swoosh, stem, bowl),
    ),
  );
}

class _LogoArcPainter extends CustomPainter {
  const _LogoArcPainter(this.swoosh, this.stem, this.bowl);

  final Color swoosh;
  final Color stem;
  final Color bowl;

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
    canvas
      ..scale(size.width / 252)
      ..drawPath(_swooshPath, Paint()..color = swoosh)
      ..drawPath(_stemPath, Paint()..color = stem)
      ..drawPath(_bowlPath, Paint()..color = bowl);
  }

  @override
  bool shouldRepaint(_LogoArcPainter old) =>
      old.swoosh != swoosh || old.stem != stem || old.bowl != bowl;
}
