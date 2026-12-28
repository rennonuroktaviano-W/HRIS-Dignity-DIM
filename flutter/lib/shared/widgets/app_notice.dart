import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'app_card.dart';

/// Pemberitahuan pendek yang perlu dibaca sebelum lanjut.
class AppNotice extends StatelessWidget {
  const AppNotice(this.message, {super.key});

  final String message;

  @override
  Widget build(BuildContext context) => AppCard(
    color: AppColors.warningSoft,
    radius: 20,
    padding: const EdgeInsets.all(14),
    child: Row(
      spacing: 12,
      children: [
        const Icon(Icons.info_outline_rounded, color: AppColors.warning),
        Expanded(
          child: Text(
            message,
            style: AppText.item.copyWith(
              fontSize: 14,
              color: AppColors.warning,
            ),
          ),
        ),
      ],
    ),
  );
}
