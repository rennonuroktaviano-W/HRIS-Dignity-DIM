import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/widgets/app_card.dart';
import '../../../../shared/widgets/entrance.dart';
import '../../../../shared/widgets/press_scale.dart';
import '../../domain/plan.dart';

IconData planIcon(PlanCategory category) => switch (category) {
  PlanCategory.visit => Icons.place_outlined,
  PlanCategory.meeting => Icons.groups_outlined,
  PlanCategory.task => Icons.task_alt_rounded,
  PlanCategory.other => Icons.edit_note_rounded,
};

/// Plan satu hari sebagai jalan berkelok dari atas ke bawah.
class PlanRoute extends StatelessWidget {
  const PlanRoute({
    required this.plans,
    required this.onOpen,
    required this.onToggle,
    super.key,
  });

  final List<Plan> plans;
  final ValueChanged<Plan> onOpen;

  /// Bulatan di jalan diketuk untuk menandai selesai.
  final ValueChanged<Plan> onToggle;

  static const _railWidth = 74.0;
  static const _nodeSize = 46.0;
  static const _nodeTop = 14.0;

  /// Titik tengah bulatan, bergantian kiri dan kanan.
  static Offset _center(int index) =>
      Offset(index.isEven ? _nodeSize / 2 : 44, _nodeTop + _nodeSize / 2);

  @override
  Widget build(BuildContext context) {
    final nextIndex = plans.indexWhere((plan) => !plan.isDone);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (final (index, plan) in plans.indexed)
          Entrance(
            key: ValueKey(plan.id),
            index: index + 2,
            child: CustomPaint(
              painter: index == plans.length - 1
                  ? null
                  : _RoadPainter(
                      from: _center(index),
                      to: _center(index + 1),
                      isDone: plan.isDone,
                      color: plan.isDone ? AppColors.deep : AppColors.tint,
                      dash: plan.isDone ? AppColors.highlight : AppColors.muted,
                    ),
              child: Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: Stack(
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(left: _railWidth),
                      child: _StopCard(
                        plan: plan,
                        isNext: index == nextIndex,
                        onTap: () => onOpen(plan),
                      ),
                    ),
                    Positioned(
                      left: _center(index).dx - _nodeSize / 2,
                      top: _nodeTop,
                      child: _Node(
                        plan: plan,
                        isNext: index == nextIndex,
                        onTap: () => onToggle(plan),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class _Node extends StatelessWidget {
  const _Node({required this.plan, required this.isNext, required this.onTap});

  final Plan plan;
  final bool isNext;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    checked: plan.isDone,
    label: 'Selesai: ${plan.title}',
    excludeSemantics: true,
    child: PressScale(
      scale: 0.8,
      hasSparks: true,
      child: GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 260),
          width: PlanRoute._nodeSize,
          height: PlanRoute._nodeSize,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: plan.isDone
                ? AppColors.deep
                : isNext
                ? AppColors.highlight
                : AppColors.surface,
            border: Border.all(
              color: plan.isDone || isNext
                  ? AppColors.background
                  : AppColors.line,
              width: 3,
            ),
          ),
          child: Icon(
            plan.isDone ? Icons.check_rounded : planIcon(plan.category),
            size: 23,
            color: plan.isDone ? AppColors.highlight : AppColors.text,
          ),
        ),
      ),
    ),
  );
}

class _StopCard extends StatelessWidget {
  const _StopCard({
    required this.plan,
    required this.isNext,
    required this.onTap,
  });

  final Plan plan;
  final bool isNext;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => AppCard(
    radius: 24,
    padding: const EdgeInsets.fromLTRB(16, 13, 16, 14),
    onTap: onTap,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          '${plan.timeLabel}, ${plan.category.label.toLowerCase()}',
          style: AppText.caption,
        ),
        Text(
          plan.title,
          style: AppText.section.copyWith(
            fontSize: 17,
            color: plan.isDone ? AppColors.muted : AppColors.text,
          ),
        ),
        for (final (icon, text) in [
          if (plan.place case final place?) (Icons.place_outlined, place),
          if (plan.isDone && plan.result != null)
            (Icons.flag_outlined, plan.result!)
          else if (plan.note case final note?)
            (Icons.notes_rounded, note),
          if (plan.files.isNotEmpty)
            (Icons.attach_file_rounded, '${plan.files.length} lampiran'),
        ])
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 6,
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 1),
                  child: Icon(icon, size: 17, color: AppColors.primary),
                ),
                Expanded(
                  child: Text(
                    text,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: AppText.caption,
                  ),
                ),
              ],
            ),
          ),
      ],
    ),
  );
}

/// Potongan jalan dari satu bulatan ke bulatan berikutnya.
class _RoadPainter extends CustomPainter {
  const _RoadPainter({
    required this.from,
    required this.to,
    required this.isDone,
    required this.color,
    required this.dash,
  });

  final Offset from;

  /// Dihitung dari atas potongan berikutnya.
  final Offset to;
  final bool isDone;
  final Color color;
  final Color dash;

  @override
  void paint(Canvas canvas, Size size) {
    final end = to.translate(0, size.height);
    final bend = (end.dy - from.dy) * 0.5;
    final road = Path()
      ..moveTo(from.dx, from.dy)
      ..cubicTo(from.dx, from.dy + bend, end.dx, end.dy - bend, end.dx, end.dy);
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;
    canvas.drawPath(
      road,
      paint
        ..color = color
        ..strokeWidth = 14,
    );
    // Garis putus di tengah jalan.
    paint
      ..color = dash
      ..strokeWidth = 2;
    for (final metric in road.computeMetrics()) {
      for (var at = 0.0; at < metric.length; at += 13) {
        canvas.drawPath(metric.extractPath(at, at + 6), paint);
      }
    }
  }

  @override
  bool shouldRepaint(_RoadPainter old) =>
      old.isDone != isDone || old.from != from || old.to != to;
}
