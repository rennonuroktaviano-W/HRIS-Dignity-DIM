import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';

enum RadarState { searching, inside, outside }

/// Kantor di tengah, area absen di sekelilingnya, dan posisi karyawan.
///
/// Gambar ini menunjukkan dalam atau luar area, bukan arah sebenarnya.
class LocationRadar extends StatefulWidget {
  const LocationRadar({required this.state, super.key});

  final RadarState state;

  @override
  State<LocationRadar> createState() => _LocationRadarState();
}

class _LocationRadarState extends State<LocationRadar>
    with SingleTickerProviderStateMixin {
  static const _areaSize = 210.0;

  late final _pulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 2200),
  );

  bool get _light => widget.state == RadarState.outside;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _pulse.stop();
    } else if (!_pulse.isAnimating) {
      _pulse.repeat();
    }
  }

  @override
  void dispose() {
    _pulse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: OverflowBox(
      minWidth: 0,
      minHeight: 0,
      maxWidth: 460,
      maxHeight: 460,
      child: SizedBox.square(
        dimension: 460,
        child: Stack(
          alignment: Alignment.center,
          children: [
            _circle(460, _light ? AppColors.field : _blend(0.1)),
            _circle(330, _light ? AppColors.segment : _blend(0.2)),
            if (!_light)
              AnimatedBuilder(
                animation: _pulse,
                builder: (_, child) => Transform.scale(
                  scale: 1 + 0.9 * Curves.easeOut.transform(_pulse.value),
                  child: Opacity(
                    opacity: 0.4 * (1 - _pulse.value),
                    child: child,
                  ),
                ),
                child: _circle(_areaSize, AppColors.silver),
              ),
            CustomPaint(
              size: const Size.square(_areaSize),
              painter: _AreaPainter(
                fill: _light ? AppColors.surface : AppColors.navyBright,
                line: _light ? AppColors.silver : Colors.white,
              ),
            ),
            _office(),
            _person(),
          ],
        ),
      ),
    ),
  );

  Color _blend(double amount) =>
      Color.lerp(AppColors.navy, AppColors.navyBright, amount * 4)!;

  Widget _circle(double size, Color color) => Container(
    width: size,
    height: size,
    decoration: BoxDecoration(shape: BoxShape.circle, color: color),
  );

  Widget _office() => Container(
    width: 64,
    height: 64,
    decoration: BoxDecoration(
      color: AppColors.accent,
      borderRadius: BorderRadius.circular(22),
    ),
    child: const Icon(Icons.apartment_rounded, size: 34, color: AppColors.ink),
  );

  Widget _person() {
    final still = MediaQuery.disableAnimationsOf(context);
    final offset = switch (widget.state) {
      RadarState.searching => null,
      RadarState.inside => const Offset(46, -48),
      RadarState.outside => const Offset(118, -112),
    };
    return TweenAnimationBuilder(
      key: ValueKey(widget.state),
      tween: Tween<double>(begin: still ? 1 : 0, end: 1),
      duration: const Duration(milliseconds: 900),
      curve: Curves.easeOutBack,
      builder: (_, value, child) => offset == null
          ? const SizedBox.shrink()
          : Transform.translate(
              // Titik bergerak dari luar menuju posisinya.
              offset: offset * (1 + (1 - value)),
              child: Transform.scale(scale: value, child: child),
            ),
      child: Container(
        width: 52,
        height: 52,
        decoration: BoxDecoration(
          color: AppColors.silver,
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white, width: 4),
        ),
        child: const Icon(
          Icons.person_outline_rounded,
          size: 26,
          color: AppColors.ink,
        ),
      ),
    );
  }
}

class _AreaPainter extends CustomPainter {
  const _AreaPainter({required this.fill, required this.line});

  static const _dashes = 48;

  final Color fill;
  final Color line;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    canvas.drawOval(rect, Paint()..color = fill);
    final paint = Paint()
      ..color = line
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3;
    const step = 2 * 3.141592653589793 / _dashes;
    for (var i = 0; i < _dashes; i++) {
      canvas.drawArc(rect.deflate(1.5), i * step, step * 0.55, false, paint);
    }
  }

  @override
  bool shouldRepaint(_AreaPainter old) => old.fill != fill || old.line != line;
}
