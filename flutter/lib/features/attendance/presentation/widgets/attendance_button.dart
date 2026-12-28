import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../shared/widgets/app_button.dart';

enum AttendanceStage {
  checkIn(
    'Absen masuk',
    Icons.fingerprint_rounded,
    AppColors.accent,
    AppColors.ink,
  ),
  checkOut(
    'Absen pulang',
    Icons.fingerprint_rounded,
    AppColors.navyBright,
    Colors.white,
  ),
  done('Selesai', Icons.check_rounded, AppColors.successSolid, Colors.white);

  const AttendanceStage(this.label, this.icon, this.color, this.foreground);

  final String label;
  final IconData icon;
  final Color color;
  final Color foreground;
}

/// Tombol absen bulat dengan denyut selama absen belum lengkap.
class AttendanceButton extends StatefulWidget {
  const AttendanceButton({
    required this.stage,
    required this.onPressed,
    super.key,
  });

  final AttendanceStage stage;
  final VoidCallback onPressed;

  @override
  State<AttendanceButton> createState() => _AttendanceButtonState();
}

class _AttendanceButtonState extends State<AttendanceButton>
    with SingleTickerProviderStateMixin {
  late final _pulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 2200),
  );

  bool get _done => widget.stage == AttendanceStage.done;

  void _sync() {
    if (_done || MediaQuery.disableAnimationsOf(context)) {
      _pulse
        ..stop()
        ..value = 0;
    } else if (!_pulse.isAnimating) {
      _pulse.repeat();
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(AttendanceButton oldWidget) {
    super.didUpdateWidget(oldWidget);
    _sync();
  }

  @override
  void dispose() {
    _pulse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final stage = widget.stage;
    return SizedBox.square(
      dimension: 164,
      child: Stack(
        fit: StackFit.expand,
        children: [
          AnimatedBuilder(
            animation: _pulse,
            builder: (_, child) => Transform.scale(
              scale: 1 + 0.26 * Curves.easeOut.transform(_pulse.value),
              child: Opacity(opacity: 0.35 * (1 - _pulse.value), child: child),
            ),
            child: DecoratedBox(
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: stage.color,
              ),
            ),
          ),
          PressScale(
            child: Material(
              color: stage.color,
              shape: const CircleBorder(),
              animationDuration: const Duration(milliseconds: 500),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: _done ? null : widget.onPressed,
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 420),
                  switchInCurve: Curves.easeOutBack,
                  transitionBuilder: (child, animation) =>
                      ScaleTransition(scale: animation, child: child),
                  child: FittedBox(
                    key: ValueKey(stage),
                    fit: BoxFit.scaleDown,
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        spacing: 6,
                        children: [
                          Icon(stage.icon, size: 54, color: stage.foreground),
                          Text(
                            stage.label,
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: stage.foreground,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
