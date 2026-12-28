import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../shared/widgets/app_card.dart';
import '../../../../shared/widgets/press_scale.dart';
import '../../domain/plan.dart';

/// Tujuh hari dalam satu minggu. Titik menandai hari yang punya plan.
class PlanWeek extends StatelessWidget {
  const PlanWeek({
    required this.selected,
    required this.today,
    required this.plans,
    required this.onChanged,
    super.key,
  });

  final DateTime selected;
  final DateTime today;
  final List<Plan> plans;
  final ValueChanged<DateTime> onChanged;

  DateTime _shift(int days) =>
      DateTime(selected.year, selected.month, selected.day + days);

  @override
  Widget build(BuildContext context) {
    final monday = _shift(1 - selected.weekday);
    return AppCard(
      radius: 28,
      padding: const EdgeInsets.fromLTRB(8, 6, 8, 8),
      child: Column(
        children: [
          Row(
            children: [
              IconButton(
                tooltip: 'Minggu sebelumnya',
                onPressed: () => onChanged(_shift(-7)),
                icon: const Icon(Icons.chevron_left_rounded),
              ),
              Expanded(
                child: Text(
                  formatMonth(selected),
                  textAlign: TextAlign.center,
                  style: AppText.item,
                ),
              ),
              IconButton(
                tooltip: 'Minggu berikutnya',
                onPressed: () => onChanged(_shift(7)),
                icon: const Icon(Icons.chevron_right_rounded),
              ),
            ],
          ),
          GestureDetector(
            onHorizontalDragEnd: (details) =>
                switch (details.primaryVelocity ?? 0) {
                  > 200 => onChanged(_shift(-7)),
                  < -200 => onChanged(_shift(7)),
                  _ => null,
                },
            child: Row(
              children: [
                for (var i = 0; i < 7; i++)
                  Expanded(
                    child: _day(
                      DateTime(monday.year, monday.month, monday.day + i),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _day(DateTime day) {
    final isSelected = day == selected;
    final count = plans.where((plan) => isSameDay(plan.date, day)).length;
    return Semantics(
      button: true,
      selected: isSelected,
      label: '${formatDayDate(day)}, $count plan',
      excludeSemantics: true,
      child: PressScale(
        scale: 0.88,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: () => onChanged(day),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 240),
            padding: const EdgeInsets.symmetric(vertical: 9),
            decoration: BoxDecoration(
              color: isSelected ? AppColors.deep : Colors.transparent,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Column(
              children: [
                Text(
                  formatDayName(day).substring(0, 3),
                  maxLines: 1,
                  textScaler: TextScaler.noScaling,
                  style: AppText.caption.copyWith(
                    fontSize: 12,
                    color: isSelected ? AppColors.onDeep : null,
                  ),
                ),
                Text(
                  '${day.day}',
                  maxLines: 1,
                  textScaler: TextScaler.noScaling,
                  style: AppText.section.copyWith(
                    fontSize: 18,
                    color: isSelected
                        ? Colors.white
                        : day == today
                        ? AppColors.primary
                        : AppColors.text,
                  ),
                ),
                const SizedBox(height: 3),
                Container(
                  width: 6,
                  height: 6,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: count == 0
                        ? Colors.transparent
                        : isSelected
                        ? AppColors.highlight
                        : AppColors.primary,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
