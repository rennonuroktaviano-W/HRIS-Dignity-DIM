import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'app_card.dart';
import 'press_scale.dart';

/// Ikon di atas kotak membulat.
class IconTile extends StatelessWidget {
  const IconTile(
    this.icon, {
    this.tone = Tone.neutral,
    this.size = 44,
    super.key,
  });

  final IconData icon;
  final Tone tone;
  final double size;

  @override
  Widget build(BuildContext context) => Container(
    width: size,
    height: size,
    decoration: BoxDecoration(
      color: tone.background,
      borderRadius: BorderRadius.circular(size * 0.34),
    ),
    child: PressTilt(
      child: Icon(icon, size: size * 0.52, color: tone.foreground),
    ),
  );
}

/// Baris dengan judul, keterangan, dan isi di sisi kanan.
///
/// Berdiri sendiri sebagai kartu, atau menyatu di dalam [TileGroup].
class AppTile extends StatelessWidget {
  const AppTile({
    required this.title,
    this.subtitle,
    this.icon,
    this.leading,
    this.tone = Tone.neutral,
    this.trailing,
    this.onTap,
    super.key,
  });

  final String title;
  final String? subtitle;

  /// Gambar kecil di sisi kiri, berwarna sesuai [tone].
  final IconData? icon;

  /// Pengganti [icon], misalnya wajah atau tanggal.
  final Widget? leading;
  final Tone tone;
  final Widget? trailing;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final leading =
        this.leading ??
        switch (icon) {
          final icon? => IconTile(icon, tone: tone),
          null => null,
        };
    final row = ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 44),
      child: Row(
        children: [
          if (leading != null) ...[leading, const SizedBox(width: 12)],
          Expanded(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: AppText.item),
                if (subtitle case final subtitle?)
                  Text(subtitle, style: AppText.caption),
              ],
            ),
          ),
          if (trailing case final trailing?) ...[
            const SizedBox(width: 12),
            IconTheme.merge(
              data: const IconThemeData(color: AppColors.muted, size: 22),
              child: trailing,
            ),
          ],
        ],
      ),
    );
    if (context.findAncestorWidgetOfExactType<TileGroup>() == null) {
      return AppCard(
        radius: 24,
        padding: const EdgeInsets.all(14),
        onTap: onTap,
        child: row,
      );
    }
    final content = Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 11),
      child: row,
    );
    return onTap == null
        ? content
        : PressScale(
            scale: 0.97,
            radius: 20,
            color: AppColors.surface,
            child: InkWell(
              borderRadius: BorderRadius.circular(20),
              onTap: onTap,
              child: content,
            ),
          );
  }
}

/// Beberapa [AppTile] dalam satu kartu dengan garis pemisah.
class TileGroup extends StatelessWidget {
  const TileGroup({required this.children, super.key});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) => AppCard(
    padding: const EdgeInsets.symmetric(vertical: 6),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (final (index, child) in children.indexed) ...[
          if (index > 0)
            Divider(
              height: 1,
              thickness: 1,
              indent: 16,
              endIndent: 16,
              color: AppColors.line,
            ),
          child,
        ],
      ],
    ),
  );
}

class StatusTag extends StatelessWidget {
  const StatusTag(this.label, this.tone, {super.key});
  const StatusTag.success(this.label, {super.key}) : tone = Tone.success;
  const StatusTag.warning(this.label, {super.key}) : tone = Tone.warning;
  const StatusTag.neutral(this.label, {super.key}) : tone = Tone.neutral;

  final String label;
  final Tone tone;

  @override
  Widget build(BuildContext context) => DecoratedBox(
    decoration: ShapeDecoration(
      color: tone.background,
      shape: const StadiumBorder(),
    ),
    child: Padding(
      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 5),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 13,
          height: 1.4,
          fontWeight: FontWeight.w600,
          color: tone.foreground,
        ),
      ),
    ),
  );
}
