import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/entrance.dart';
import '../../../shared/widgets/logo_arc.dart';
import '../domain/leave_request.dart';

class LeaveSentPage extends StatelessWidget {
  const LeaveSentPage({required this.request, super.key});

  final LeaveRequest request;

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
                        const Entrance(
                          index: 3,
                          child: Text(
                            'Pengajuan terkirim',
                            style: AppText.display,
                          ),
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
                  label: 'Kembali ke halaman cuti',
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
                '${request.type.label}, ${request.days} hari',
                style: const TextStyle(
                  fontSize: 20,
                  height: 1.4,
                  fontWeight: FontWeight.w700,
                ),
              ),
              Text(
                formatRange(request.start, request.end),
                style: AppText.caption.copyWith(fontSize: 15),
              ),
            ],
          ),
          _step(
            icon: Icons.check_rounded,
            title: 'Pengajuan dikirim',
            subtitle: formatDate(request.submittedAt),
            background: AppColors.brand,
            foreground: Colors.white,
          ),
          _step(
            icon: Icons.schedule_rounded,
            title: 'Menunggu persetujuan',
            subtitle: 'HR akan memeriksa pengajuanmu',
            background: AppColors.warningSoft,
            foreground: AppColors.warning,
          ),
        ],
      ),
    ),
  );

  Widget _step({
    required IconData icon,
    required String title,
    required String subtitle,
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
            Text(title, style: AppText.item),
            Text(subtitle, style: AppText.caption),
          ],
        ),
      ),
    ],
  );
}
