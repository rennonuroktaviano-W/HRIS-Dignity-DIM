import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Foto profil. Tanpa foto, wajahnya digambar dari nama, jadi orang yang sama
/// selalu mendapat wajah yang sama.
class PersonAvatar extends StatelessWidget {
  const PersonAvatar({
    required this.name,
    this.picture,
    this.size = 44,
    super.key,
  });

  final String name;
  final ImageProvider? picture;
  final double size;

  @override
  Widget build(BuildContext context) {
    final face = CustomPaint(
      size: Size.square(size),
      painter: _FacePainter(
        name.trim().toLowerCase().codeUnits.fold(
          0,
          (total, unit) => (total * 31 + unit) % 1000003,
        ),
      ),
    );
    return ExcludeSemantics(
      child: ClipRRect(
        borderRadius: BorderRadius.circular(size * 0.34),
        child: switch (picture) {
          final picture? => Image(
            // Foto dari kamera jauh lebih besar dari yang ditampilkan.
            image: ResizeImage(
              picture,
              width: (size * MediaQuery.devicePixelRatioOf(context) * 1.5)
                  .round(),
              policy: ResizeImagePolicy.fit,
            ),
            width: size,
            height: size,
            fit: BoxFit.cover,
            gaplessPlayback: true,
            frameBuilder: (_, image, frame, _) => frame == null ? face : image,
            errorBuilder: (_, _, _) => face,
          ),
          null => face,
        },
      ),
    );
  }
}

class _FacePainter extends CustomPainter {
  const _FacePainter(this.seed);

  static const _palette = [
    (Color(0xFFFFD9A8), Color(0xFFE8833A)),
    (Color(0xFFD9E7FF), Color(0xFF4F7FD6)),
    (Color(0xFFFFDCE3), Color(0xFFD9607F)),
    (Color(0xFFE9E1FA), Color(0xFF8465C9)),
    (Color(0xFFDDF3F5), Color(0xFF2E929C)),
    (Color(0xFFFFE9C2), Color(0xFFD9962B)),
    (Color(0xFFDDF3E2), Color(0xFF3F9D68)),
  ];

  final int seed;

  @override
  void paint(Canvas canvas, Size size) {
    final (background, body) = _palette[seed % _palette.length];
    canvas
      ..scale(size.width / 48)
      ..drawRect(
        const Rect.fromLTWH(0, 0, 48, 48),
        Paint()..color = background,
      );
    // Miring dan geser sedikit supaya tiap orang terlihat berbeda.
    final tilt = (seed ~/ 7 % 5 - 2) * 0.09;
    final shift = (seed ~/ 35 % 3 - 1) * 2.0;
    canvas
      ..translate(24 + shift, 30)
      ..rotate(tilt);
    final round = seed ~/ 105 % 3;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(-17, -17, 34, 46),
        Radius.circular([17.0, 13.0, 10.0][round]),
      ),
      Paint()..color = body,
    );
    final line = Paint()
      ..color = AppColors.text
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeWidth = 2.4;
    canvas
      ..drawLine(const Offset(-5.5, -4), const Offset(-5.5, -2.6), line)
      ..drawLine(const Offset(5.5, -4), const Offset(5.5, -2.6), line)
      ..drawPath(
        Path()
          ..moveTo(-4, 3.5)
          ..quadraticBezierTo(0, seed ~/ 315 % 2 == 0 ? 8 : 6.5, 4, 3.5),
        line..strokeWidth = 1.9,
      );
  }

  @override
  bool shouldRepaint(_FacePainter old) => old.seed != seed;
}
