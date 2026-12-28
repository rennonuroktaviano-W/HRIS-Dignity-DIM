import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'app_button.dart';

/// Kartu baris dengan judul, keterangan, dan isi di sisi kanan.
class AppTile extends StatelessWidget {
  const AppTile({
    required this.title,
    this.subtitle,
    this.icon,
    this.trailing,
    this.onTap,
    this.color = AppColors.surface,
    this.foreground = AppColors.text,
    super.key,
  });

  final String title;
  final String? subtitle;

  /// Gambar kecil di sisi kiri.
  final IconData? icon;
  final Widget? trailing;
  final VoidCallback? onTap;
  final Color color;
  final Color foreground;

  @override
  Widget build(BuildContext context) {
    final tile = Material(
      color: color,
      borderRadius: BorderRadius.circular(18),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 56),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
            child: Row(
              children: [
                if (icon case final icon?) ...[
                  Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(
                      color: AppColors.navy,
                      borderRadius: BorderRadius.circular(15),
                    ),
                    child: Icon(icon, color: AppColors.silver, size: 25),
                  ),
                  const SizedBox(width: 14),
                ],
                Expanded(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: AppText.item.copyWith(color: foreground),
                      ),
                      if (subtitle case final subtitle?)
                        Text(subtitle, style: AppText.caption),
                    ],
                  ),
                ),
                if (trailing case final trailing?) ...[
                  const SizedBox(width: 12),
                  IconTheme.merge(
                    data: IconThemeData(color: foreground, size: 22),
                    child: trailing,
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
    return onTap == null ? tile : PressScale(child: tile);
  }
}

class StatusTag extends StatelessWidget {
  const StatusTag.success(this.label, {super.key})
    : _background = AppColors.successSoft,
      _foreground = AppColors.success;
  const StatusTag.warning(this.label, {super.key})
    : _background = AppColors.warningSoft,
      _foreground = AppColors.warning;
  const StatusTag.neutral(this.label, {super.key})
    : _background = AppColors.neutralSoft,
      _foreground = AppColors.neutral;

  final String label;
  final Color _background;
  final Color _foreground;

  @override
  Widget build(BuildContext context) => DecoratedBox(
    decoration: BoxDecoration(
      color: _background,
      borderRadius: BorderRadius.circular(10),
    ),
    child: Padding(
      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 5),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 13,
          fontWeight: FontWeight.w600,
          color: _foreground,
        ),
      ),
    ),
  );
}
