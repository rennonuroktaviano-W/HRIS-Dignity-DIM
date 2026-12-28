import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import 'press_scale.dart';

/// Pilihan berjajar dengan penanda putih yang bergeser.
class SegmentedChoice extends StatelessWidget {
  const SegmentedChoice({
    required this.labels,
    required this.selected,
    required this.onChanged,
    super.key,
  });

  final List<String> labels;
  final int selected;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) => Material(
    color: AppColors.tint,
    shape: const StadiumBorder(),
    child: Padding(
      padding: const EdgeInsets.all(4),
      child: SizedBox(
        height: 46,
        child: Stack(
          children: [
            AnimatedAlign(
              alignment: Alignment(selected / (labels.length - 1) * 2 - 1, 0),
              duration: Duration(
                milliseconds: MediaQuery.disableAnimationsOf(context) ? 0 : 320,
              ),
              curve: Curves.easeOutBack,
              child: FractionallySizedBox(
                widthFactor: 1 / labels.length,
                heightFactor: 1,
                child: const DecoratedBox(
                  decoration: ShapeDecoration(
                    color: AppColors.surface,
                    shape: StadiumBorder(),
                  ),
                ),
              ),
            ),
            Row(
              children: [
                for (final (index, label) in labels.indexed)
                  Expanded(
                    child: Semantics(
                      button: true,
                      selected: index == selected,
                      child: PressScale(
                        scale: 0.92,
                        child: InkWell(
                          customBorder: const StadiumBorder(),
                          onTap: () => onChanged(index),
                          child: Center(
                            child: Text(
                              label,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: index == selected
                                    ? FontWeight.w700
                                    : FontWeight.w500,
                                color: index == selected
                                    ? AppColors.text
                                    : AppColors.muted,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ],
        ),
      ),
    ),
  );
}
