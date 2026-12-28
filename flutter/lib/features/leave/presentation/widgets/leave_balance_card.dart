import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/widgets/count_up.dart';
import '../../../../shared/widgets/hero_card.dart';
import '../../domain/leave_request.dart';

/// Sisa cuti dengan satu garis untuk tiap hari jatah.
class LeaveBalanceCard extends StatelessWidget {
  const LeaveBalanceCard({
    required this.year,
    required this.balance,
    super.key,
  });

  final int year;
  final LeaveBalance balance;

  @override
  Widget build(BuildContext context) => HeroCard(
    child: Row(
      spacing: 18,
      children: [
        _Ring(balance),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: 4,
            children: [
              Text(
                'Sisa cuti $year',
                style: AppText.title.copyWith(
                  fontSize: 22,
                  color: Colors.white,
                ),
              ),
              Text('dari ${balance.quota} hari cuti tahunan'),
              if (balance.pending > 0)
                Text('${balance.pending} hari menunggu persetujuan'),
            ],
          ),
        ),
      ],
    ),
  );
}

class _Ring extends StatelessWidget {
  const _Ring(this.balance);

  final LeaveBalance balance;

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder(
    tween: Tween<double>(
      begin: MediaQuery.disableAnimationsOf(context) ? 1 : 0,
      end: 1,
    ),
    duration: const Duration(milliseconds: 900),
    curve: Curves.easeOutCubic,
    builder: (_, value, child) => CustomPaint(
      size: const Size.square(124),
      painter: _RingPainter(balance, value),
      child: child,
    ),
    child: SizedBox.square(
      dimension: 124,
      child: Center(
        child: CountUp(
          value: balance.remaining,
          style: AppText.title.copyWith(fontSize: 38, color: Colors.white),
        ),
      ),
    ),
  );
}

class _RingPainter extends CustomPainter {
  const _RingPainter(this.balance, this.progress);

  /// Jatah di atas ini digambar sebagai perbandingan supaya tetap terbaca.
  static const _maxTicks = 24;

  final LeaveBalance balance;
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    if (balance.quota <= 0) return;
    final ticks = math.min(balance.quota, _maxTicks);
    final scale = ticks / balance.quota;
    final available = (balance.available * scale * progress).round();
    final remaining = (balance.remaining * scale * progress).round();
    final radius = size.width / 2;
    canvas.translate(radius, radius);
    final paint = Paint()
      ..strokeCap = StrokeCap.round
      ..strokeWidth = math.min(12, 2 * math.pi * radius * 0.42 / ticks);
    for (var i = 0; i < ticks; i++) {
      canvas
        ..save()
        ..rotate(2 * math.pi * i / ticks)
        ..drawLine(
          Offset(0, -radius + 8),
          Offset(0, -radius + 21),
          paint
            ..color = i < available
                ? AppColors.highlight
                // Hari yang masih menunggu HR.
                : i < remaining
                ? AppColors.onDeep
                : AppColors.deepLight,
        )
        ..restore();
    }
  }

  @override
  bool shouldRepaint(_RingPainter old) =>
      old.progress != progress || old.balance != balance;
}
