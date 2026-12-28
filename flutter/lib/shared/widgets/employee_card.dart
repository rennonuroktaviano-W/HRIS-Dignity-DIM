import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

import '../../core/config/app_config.dart';
import '../../core/theme/app_colors.dart';
import 'company_logo.dart';
import 'logo_arc.dart';

/// Tumpukan kartu karyawan yang mengambang, miring saat digeser, dan berputar
/// setiap kali [turns] berubah. Setengah putaran menampilkan [back].
class EmployeeCard extends StatefulWidget {
  const EmployeeCard({
    required this.name,
    required this.companyCode,
    this.logo,
    this.turns = 0,
    this.fanned = false,
    this.back,
    this.onTap,
    super.key,
  });

  final String name;
  final String companyCode;

  /// Logo perusahaan di pojok kartu.
  final Uint8List? logo;
  final double turns;
  final bool fanned;
  final Widget? back;
  final VoidCallback? onTap;

  @override
  State<EmployeeCard> createState() => _EmployeeCardState();
}

class _EmployeeCardState extends State<EmployeeCard>
    with TickerProviderStateMixin {
  static const _size = Size(286, 176);

  late final _float = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 4),
    value: 0.5,
  );
  late final _tilt = AnimationController.unbounded(vsync: this, value: 0);
  bool _still = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _still = MediaQuery.disableAnimationsOf(context);
    if (_still) {
      _float
        ..stop()
        ..value = 0.5;
    } else if (!_float.isAnimating) {
      _float.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _float.dispose();
    _tilt.dispose();
    super.dispose();
  }

  void _release([DragEndDetails? _]) => _tilt.animateWith(
    SpringSimulation(
      const SpringDescription(mass: 1, stiffness: 170, damping: 9),
      _tilt.value,
      0,
      0,
    ),
  );

  @override
  Widget build(BuildContext context) {
    final duration = Duration(milliseconds: _still ? 0 : 750);
    return Center(
      child: FittedBox(
        fit: BoxFit.scaleDown,
        child: SizedBox.fromSize(
          size: _size,
          child: GestureDetector(
            onTap: widget.onTap,
            onHorizontalDragUpdate: _still
                ? null
                : (details) => _tilt.value = (_tilt.value + details.delta.dx)
                      .clamp(-110, 110),
            onHorizontalDragEnd: _still ? null : _release,
            onHorizontalDragCancel: _still ? null : _release,
            child: Stack(
              clipBehavior: Clip.none,
              fit: StackFit.expand,
              children: [
                _layer(AppColors.steel, -13, -5, const Offset(-.05, .06)),
                _layer(AppColors.silver, 10, 4, const Offset(.05, .03)),
                TweenAnimationBuilder(
                  tween: Tween<double>(end: widget.turns),
                  duration: duration,
                  curve: Curves.easeOutBack,
                  builder: (_, turns, _) => AnimatedBuilder(
                    animation: Listenable.merge([_float, _tilt]),
                    builder: (_, _) => _card(turns),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _layer(Color color, double fan, double rest, Offset shift) {
    final duration = Duration(milliseconds: _still ? 0 : 650);
    return AnimatedSlide(
      offset: widget.fanned ? shift : Offset.zero,
      duration: duration,
      curve: Curves.easeOutBack,
      child: AnimatedRotation(
        turns: (widget.fanned ? fan : rest) / 360,
        duration: duration,
        curve: Curves.easeOutBack,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.32),
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: AppColors.glassEdge),
          ),
        ),
      ),
    );
  }

  Widget _card(double turns) {
    final wave = Curves.easeInOut.transform(_float.value) * 2 - 1;
    final angle = turns * 2 * math.pi + _tilt.value * 0.007;
    final showBack = math.cos(angle) < 0;
    final face = showBack
        ? Transform.flip(flipX: true, child: _back())
        : _front();
    return Transform(
      alignment: Alignment.center,
      transform: Matrix4.identity()
        ..setEntry(3, 2, 0.0012)
        ..translateByDouble(0, _still ? 0 : wave * 4, 0, 1)
        ..rotateZ(_still ? 0 : wave * 0.017)
        ..rotateY(angle),
      child: ClipRRect(borderRadius: BorderRadius.circular(24), child: face),
    );
  }

  Widget _front() => ColoredBox(
    color: AppColors.slate,
    child: Stack(
      children: [
        const Positioned(
          right: -64,
          top: -36,
          child: LogoArc(width: 226, blur: 12),
        ),
        if (widget.logo case final logo?)
          Positioned(right: 16, top: 16, child: CompanyLogo(bytes: logo)),
        const Positioned(
          left: 22,
          top: 19,
          child: Text(
            AppConfig.appName,
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: Colors.white,
            ),
          ),
        ),
        Positioned(
          left: 22,
          right: 22,
          bottom: 16,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                widget.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 26,
                  height: 1.25,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -0.5,
                  color: Colors.white,
                ),
              ),
              Text(
                widget.companyCode,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 13,
                  letterSpacing: 1.5,
                  color: AppColors.silver,
                ),
              ),
            ],
          ),
        ),
      ],
    ),
  );

  Widget _back() => ColoredBox(
    color: AppColors.navyBright,
    child: SizedBox.expand(
      child: Padding(
        padding: const EdgeInsets.all(22),
        child: DefaultTextStyle.merge(
          style: const TextStyle(color: Colors.white),
          child: widget.back ?? const SizedBox(),
        ),
      ),
    ),
  );
}
