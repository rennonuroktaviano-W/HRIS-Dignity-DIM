import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import 'app_button.dart';

/// Pilihan satu dari beberapa, tampil semuanya sekaligus.
class OptionChips<T> extends StatelessWidget {
  const OptionChips({
    required this.options,
    required this.labelOf,
    required this.selected,
    required this.onChanged,
    super.key,
  });

  final List<T> options;
  final String Function(T option) labelOf;
  final T selected;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) => Wrap(
    spacing: 8,
    runSpacing: 8,
    children: [
      for (final option in options)
        PressScale(
          child: Semantics(
            button: true,
            selected: option == selected,
            child: Material(
              color: option == selected ? AppColors.accent : AppColors.surface,
              borderRadius: BorderRadius.circular(16),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: () => onChanged(option),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 13,
                  ),
                  child: Text(
                    labelOf(option),
                    style: TextStyle(
                      fontSize: 15,
                      height: 1.3,
                      fontWeight: FontWeight.w600,
                      color: option == selected
                          ? AppColors.ink
                          : AppColors.text,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
    ],
  );
}
