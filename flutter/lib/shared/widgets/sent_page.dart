import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'app_button.dart';
import 'entrance.dart';
import 'logo_arc.dart';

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

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: AppColors.sky,
    body: Stack(
      children: [
        const Positioned(
          right: -150,
          top: -110,
          child: LogoArc(
            width: 480,
            stem: Color(0xFFA9DDFD),
            bowl: Color(0xFF4FB4F2),
          ),
        ),
        SafeArea(
          minimum: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: Align(
                  alignment: const Alignment(0, 0.2),
                  child: SingleChildScrollView(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      spacing: 26,
                      children: [
                        Entrance(
                          index: 3,
                          child: Text(title, style: AppText.display),
                        ),
                        Entrance(index: 5, child: _details()),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Entrance(
                index: 7,
                child: AppButton(
                  label: buttonLabel,
                  color: AppColors.navy,
                  onPressed: () => Navigator.of(context).pop(),
                ),
              ),
            ],
          ),
        ),
      ],
    ),
  );

  Widget _details() => DecoratedBox(
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(28),
    ),
    child: Padding(
      padding: const EdgeInsets.all(22),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: 20,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                heading,
                style: const TextStyle(
                  fontSize: 20,
                  height: 1.4,
                  fontWeight: FontWeight.w700,
                ),
              ),
              Text(
                description,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
                style: AppText.caption.copyWith(fontSize: 15),
              ),
            ],
          ),
          _step(
            icon: Icons.check_rounded,
            step: sent,
            background: AppColors.brand,
            foreground: Colors.white,
          ),
          _step(
            icon: Icons.schedule_rounded,
            step: waiting,
            background: AppColors.warningSoft,
            foreground: AppColors.warning,
          ),
        ],
      ),
    ),
  );

  Widget _step({
    required IconData icon,
    required ({String title, String subtitle}) step,
    required Color background,
    required Color foreground,
  }) => Row(
    spacing: 14,
    children: [
      CircleAvatar(
        radius: 18,
        backgroundColor: background,
        child: Icon(icon, size: 20, color: foreground),
      ),
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(step.title, style: AppText.item),
            Text(step.subtitle, style: AppText.caption),
          ],
        ),
      ),
    ],
  );
}
