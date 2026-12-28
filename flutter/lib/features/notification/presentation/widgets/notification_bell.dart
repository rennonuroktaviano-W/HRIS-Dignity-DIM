import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../shared/widgets/count_badge.dart';
import '../../../../shared/widgets/press_scale.dart';

/// Lonceng di beranda. Bergoyang sebentar saat ada kabar baru.
class NotificationBell extends StatelessWidget {
  const NotificationBell({required this.count, required this.onTap, super.key});

  /// Notifikasi yang belum dilihat.
  final int count;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final isStill = count == 0 || MediaQuery.disableAnimationsOf(context);
    return Semantics(
      button: true,
      label: 'Buka notifikasi',
      child: PressScale(
        radius: 17,
        child: GestureDetector(
          onTap: onTap,
          child: CountBadge(
            count: count,
            child: Container(
              width: 50,
              height: 50,
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(17),
              ),
              child: TweenAnimationBuilder(
                key: ValueKey(count),
                tween: Tween<double>(begin: isStill ? 1 : 0, end: 1),
                duration: const Duration(milliseconds: 900),
                builder: (_, value, child) => Transform.rotate(
                  // Ayunannya mengecil sampai berhenti.
                  angle: math.sin(value * math.pi * 6) * 0.32 * (1 - value),
                  alignment: Alignment.topCenter,
                  child: child,
                ),
                child: Icon(
                  count > 0
                      ? Icons.notifications_rounded
                      : Icons.notifications_none_rounded,
                  size: 26,
                  color: AppColors.deep,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
