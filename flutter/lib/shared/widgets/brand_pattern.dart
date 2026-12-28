import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Pola ubin datar yang mengisi seluruh tempatnya dan ikut warna perusahaan.
class BrandPattern extends StatelessWidget {
  const BrandPattern({
    this.seed = 1,
    this.tile = 50,
    this.gaps = 0.1,
    this.isQuiet = false,
    this.colors,
    super.key,
  });

  /// Angka yang sama selalu menghasilkan susunan yang sama.
  final int seed;
  final double tile;

  /// Bagian ubin yang dikosongkan, dari 0 sampai 1.
  final double gaps;

  /// Tanpa ubin warna penanda, untuk latar di belakang isi lain.
  final bool isQuiet;

  /// Bawaannya cocok di atas [AppColors.deep].
  final List<Color>? colors;

  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: RepaintBoundary(
      child: CustomPaint(
        size: Size.infinite,
        painter: _PatternPainter(
          seed: seed,
          tile: tile,
          gaps: gaps,
          colors:
              colors ??
              [
                AppColors.primary,
                AppColors.deepLight,
                AppColors.primary,
                AppColors.deepLight,
                isQuiet ? AppColors.primary : AppColors.highlight,
              ],
        ),
      ),
    ),
  );
}

class _PatternPainter extends CustomPainter {
  const _PatternPainter({
    required this.seed,
    required this.tile,
    required this.gaps,
    required this.colors,
  });

  final int seed;
  final double tile;
  final double gaps;
  final List<Color> colors;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.clipRect(Offset.zero & size);
    final columns = (size.width / tile).ceil();
    final rows = (size.height / tile).ceil();
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < columns; x++) {
        // Angka acaknya milik tiap ubin, jadi lebar layar tidak mengubahnya.
        var state = (seed * 7919 + y * 104729 + x * 1299709) % 2147483647 + 1;
        int next(int max) {
          state = state * 16807 % 2147483647;
          return state ~/ 7 % max;
        }

        next(2);
        if (next(100) < gaps * 100) continue;
        final color = colors[next(colors.length)];
        canvas
          ..save()
          ..translate((x + 0.5) * tile, (y + 0.5) * tile)
          ..rotate(next(4) * math.pi / 2)
          ..translate(-tile / 2, -tile / 2);
        _drawTile(canvas, next(5), color, colors[next(colors.length)]);
        canvas.restore();
      }
    }
  }

  void _drawTile(Canvas canvas, int kind, Color color, Color other) {
    final u = tile;
    final paint = Paint()..color = color;
    switch (kind) {
      case 0:
        canvas.drawPath(
          Path()
            ..lineTo(u, 0)
            ..arcToPoint(Offset(0, u), radius: Radius.circular(u))
            ..close(),
          paint,
        );
      case 1:
        final half = Radius.circular(u / 2);
        canvas.drawPath(
          Path()
            ..lineTo(u / 2, 0)
            ..arcToPoint(Offset(u, u / 2), radius: half)
            ..lineTo(u, u)
            ..lineTo(u / 2, u)
            ..arcToPoint(Offset(0, u / 2), radius: half)
            ..close(),
          paint,
        );
      case 2:
        canvas.drawPath(
          Path()
            ..lineTo(u, 0)
            ..lineTo(u, u)
            ..close(),
          paint,
        );
      case 3:
        for (var i = 0; i < 4; i++) {
          canvas.drawRRect(
            RRect.fromRectAndRadius(
              Rect.fromLTWH(0, u * (i / 4 + 0.05), u, u * 0.13),
              Radius.circular(u * 0.06),
            ),
            paint,
          );
        }
      default:
        canvas
          ..drawRRect(
            RRect.fromRectAndRadius(
              Rect.fromLTWH(0, 0, u, u),
              Radius.circular(u * 0.28),
            ),
            paint,
          )
          ..drawLine(
            Offset(u * 0.28, u / 2),
            Offset(u * 0.72, u / 2),
            Paint()
              ..color = other
              ..strokeWidth = u * 0.16
              ..strokeCap = StrokeCap.round,
          );
    }
  }

  @override
  bool shouldRepaint(_PatternPainter old) =>
      old.seed != seed ||
      old.tile != tile ||
      old.gaps != gaps ||
      old.colors.first != colors.first ||
      old.colors.last != colors.last;
}
