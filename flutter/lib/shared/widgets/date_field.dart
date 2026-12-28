import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import 'press_scale.dart';

/// Kotak tanggal yang membuka kalender saat diketuk.
class DateField extends StatelessWidget {
  const DateField({
    required this.label,
    required this.value,
    required this.hasError,
    required this.onTap,
    super.key,
  });

  final String label;
  final DateTime? value;
  final bool hasError;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => PickerField(
    label: label,
    icon: Icons.calendar_today_rounded,
    value: value == null ? null : formatShortDate(value!),
    hasError: hasError,
    onTap: onTap,
  );
}

/// Kotak yang isinya dipilih, bukan diketik.
class PickerField extends StatelessWidget {
  const PickerField({
    required this.label,
    required this.icon,
    required this.value,
    required this.onTap,
    this.hasError = false,
    super.key,
  });

  final String label;
  final IconData icon;

  /// Kosong kalau belum dipilih.
  final String? value;
  final bool hasError;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => PressScale(
    radius: 20,
    child: Material(
      color: AppColors.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(
          color: hasError ? AppColors.danger : Colors.transparent,
          width: 2,
        ),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                spacing: 6,
                children: [
                  Icon(icon, size: 14, color: AppColors.primary),
                  Expanded(child: Text(label, style: AppText.caption)),
                ],
              ),
              Text(
                value ?? 'Pilih',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 16,
                  height: 1.45,
                  fontWeight: value == null ? FontWeight.w400 : FontWeight.w600,
                  color: value == null ? AppColors.muted : AppColors.text,
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

/// Pesan kesalahan di bawah isian. Tidak memakan tempat kalau kosong.
class FieldError extends StatelessWidget {
  const FieldError(this.message, {super.key});

  final String? message;

  @override
  Widget build(BuildContext context) => switch (message) {
    final message? => Padding(
      padding: const EdgeInsets.fromLTRB(16, 6, 16, 0),
      child: Semantics(
        liveRegion: true,
        child: Text(
          message,
          style: const TextStyle(fontSize: 12, color: AppColors.danger),
        ),
      ),
    ),
    null => const SizedBox.shrink(),
  };
}
