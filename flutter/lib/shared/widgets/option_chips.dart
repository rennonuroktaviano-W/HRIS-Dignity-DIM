import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import 'app_card.dart';
import 'press_scale.dart';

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
        Semantics(
          button: true,
          selected: option == selected,
          child: AppCard(
            color: option == selected ? AppColors.deep : null,
            radius: 24,
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 13),
            hasSparks: true,
            onTap: () => onChanged(option),
            child: Text(
              labelOf(option),
              style: TextStyle(
                fontSize: 15,
                height: 1.3,
                fontWeight: FontWeight.w600,
                color: option == selected ? Colors.white : AppColors.text,
              ),
            ),
          ),
        ),
    ],
  );
}

/// Pilihan bergambar yang berjajar sama lebar.
class OptionTiles<T> extends StatelessWidget {
  const OptionTiles({
    required this.options,
    required this.labelOf,
    required this.iconOf,
    required this.selected,
    required this.onChanged,
    this.descriptionOf,
    this.isEnabled,
    this.columns = 3,
    super.key,
  });

  final List<T> options;
  final String Function(T option) labelOf;
  final IconData Function(T option) iconOf;
  final String Function(T option)? descriptionOf;

  /// Pilihan yang tidak bisa dipakai tampil redup.
  final bool Function(T option)? isEnabled;
  final T selected;
  final ValueChanged<T> onChanged;
  final int columns;

  @override
  Widget build(BuildContext context) => Column(
    spacing: 10,
    children: [
      for (var start = 0; start < options.length; start += columns)
        IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: 10,
            children: [
              for (var i = start; i < start + columns; i++)
                Expanded(
                  child: i < options.length
                      ? _tile(options[i])
                      : const SizedBox(),
                ),
            ],
          ),
        ),
    ],
  );

  Widget _tile(T option) {
    final isSelected = option == selected;
    final canPick = isEnabled?.call(option) ?? true;
    return Semantics(
      button: true,
      enabled: canPick,
      selected: isSelected,
      child: AppCard(
        color: isSelected
            ? AppColors.deep
            : canPick
            ? null
            : AppColors.surface.withValues(alpha: 0.5),
        radius: 24,
        padding: const EdgeInsets.all(14),
        hasSparks: true,
        onTap: canPick ? () => onChanged(option) : null,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            PressTilt(
              child: Icon(
                iconOf(option),
                size: 26,
                color: isSelected
                    ? AppColors.highlight
                    : canPick
                    ? AppColors.primary
                    : AppColors.muted,
              ),
            ),
            const SizedBox(height: 18),
            Text(
              labelOf(option),
              style: TextStyle(
                fontSize: 15,
                height: 1.35,
                fontWeight: FontWeight.w700,
                color: isSelected
                    ? Colors.white
                    : canPick
                    ? AppColors.text
                    : AppColors.muted,
              ),
            ),
            if (descriptionOf case final descriptionOf?)
              Text(
                descriptionOf(option),
                style: TextStyle(
                  fontSize: 13,
                  height: 1.4,
                  color: isSelected ? AppColors.onDeep : AppColors.muted,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
