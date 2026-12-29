import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/widgets/app_card.dart';
import '../../../../shared/widgets/press_scale.dart';

/// Jumlah unit dengan tombol kurang dan tambah, dari 1 sampai [max].
class QuantityField extends StatelessWidget {
  const QuantityField({
    required this.value,
    required this.max,
    required this.onChanged,
    super.key,
  });

  final int value;
  final int max;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) => AppCard(
    radius: 20,
    padding: const EdgeInsets.fromLTRB(16, 8, 8, 8),
    child: Row(
      spacing: 8,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Jumlah', style: AppText.caption),
              Semantics(
                liveRegion: true,
                child: Text('$value unit', style: AppText.item),
              ),
            ],
          ),
        ),
        _button(
          icon: Icons.remove_rounded,
          label: 'Kurangi jumlah',
          background: AppColors.tint,
          foreground: AppColors.text,
          onPressed: value > 1 ? () => onChanged(value - 1) : null,
        ),
        _button(
          icon: Icons.add_rounded,
          label: 'Tambah jumlah',
          background: AppColors.deep,
          foreground: Colors.white,
          onPressed: value < max ? () => onChanged(value + 1) : null,
        ),
      ],
    ),
  );

  Widget _button({
    required IconData icon,
    required String label,
    required Color background,
    required Color foreground,
    required VoidCallback? onPressed,
  }) => PressScale(
    scale: 0.88,
    isEnabled: onPressed != null,
    child: IconButton(
      tooltip: label,
      onPressed: onPressed,
      style: IconButton.styleFrom(
        backgroundColor: background,
        foregroundColor: foreground,
        disabledBackgroundColor: AppColors.tint,
        disabledForegroundColor: AppColors.muted.withValues(alpha: 0.5),
        minimumSize: const Size.square(46),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
      ),
      icon: Icon(icon, size: 22),
    ),
  );
}
