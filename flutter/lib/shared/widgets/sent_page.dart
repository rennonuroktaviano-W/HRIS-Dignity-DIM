import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'app_button.dart';
import 'app_card.dart';
import 'brand_pattern.dart';
import 'entrance.dart';

/// Halaman setelah data terkirim dan menunggu pemeriksaan HR.
class SentPage extends StatelessWidget {
  const SentPage({
    required this.title,
    required this.heading,
    required this.description,
    required this.sent,
    required this.waiting,
    required this.buttonLabel,
    super.key,
  });

  final String title;
  final String heading;
  final String description;
  final ({String title, String subtitle}) sent;
  final ({String title, String subtitle}) waiting;
  final String buttonLabel;

  static const _badge = 72.0;

  @override
  Widget build(BuildContext context) {
    final highlight = AppColors.highlight;
    return Scaffold(
      backgroundColor: highlight,
      body: LayoutBuilder(
        builder: (context, constraints) => Stack(
          children: [
            Positioned.fill(
              child: BrandPattern(
                seed: 19,
                gaps: 0.15,
                colors: [
                  Color.lerp(highlight, AppColors.deep, 0.14)!,
                  Color.lerp(highlight, Colors.white, 0.35)!,
                  Color.lerp(highlight, AppColors.deep, 0.14)!,
                  AppColors.deep,
                ],
              ),
            ),
            Positioned(
              left: 0,
              right: 0,
              bottom: 0,
              child: Container(
                constraints: BoxConstraints(
                  maxHeight: constraints.maxHeight * 0.86,
                ),
                decoration: const BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(34)),
                ),
                child: SingleChildScrollView(
                  clipBehavior: Clip.none,
                  padding: EdgeInsets.fromLTRB(
                    26,
                    0,
                    26,
                    24 + MediaQuery.paddingOf(context).bottom,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: _content(context),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _content(BuildContext context) => [
    Entrance(
      index: 2,
      child: Transform.translate(
        offset: const Offset(0, -_badge / 2),
        child: Align(
          alignment: Alignment.centerLeft,
          child: Container(
            width: _badge,
            height: _badge,
            decoration: BoxDecoration(
              color: AppColors.deep,
              borderRadius: BorderRadius.circular(24),
            ),
            child: Icon(
              Icons.check_rounded,
              size: 42,
              color: AppColors.highlight,
            ),
          ),
        ),
      ),
    ),
    Entrance(
      index: 3,
      child: Text(title, style: AppText.title.copyWith(fontSize: 32)),
    ),
    const SizedBox(height: 14),
    Entrance(
      index: 4,
      child: AppCard(
        color: AppColors.background,
        radius: 22,
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(heading, style: AppText.section),
            Text(
              description,
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
              style: AppText.caption.copyWith(fontSize: 15),
            ),
          ],
        ),
      ),
    ),
    const SizedBox(height: 18),
    Entrance(
      index: 5,
      child: Column(
        children: [
          _step(
            icon: Icons.check_rounded,
            step: sent,
            background: AppColors.deep,
            foreground: AppColors.highlight,
            hasNext: true,
          ),
          _step(
            icon: Icons.schedule_rounded,
            step: waiting,
            background: AppColors.warningSoft,
            foreground: AppColors.warning,
            hasNext: false,
          ),
        ],
      ),
    ),
    const SizedBox(height: 24),
    Entrance(
      index: 6,
      child: AppButton(
        label: buttonLabel,
        onPressed: () => Navigator.of(context).pop(),
      ),
    ),
  ];

  Widget _step({
    required IconData icon,
    required ({String title, String subtitle}) step,
    required Color background,
    required Color foreground,
    required bool hasNext,
  }) => IntrinsicHeight(
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 14,
      children: [
        Column(
          children: [
            CircleAvatar(
              radius: 15,
              backgroundColor: background,
              child: Icon(icon, size: 18, color: foreground),
            ),
            if (hasNext)
              Expanded(child: Container(width: 2, color: AppColors.line)),
          ],
        ),
        Expanded(
          child: Padding(
            padding: EdgeInsets.only(bottom: hasNext ? 18 : 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(step.title, style: AppText.item),
                Text(step.subtitle, style: AppText.caption),
              ],
            ),
          ),
        ),
      ],
    ),
  );
}
