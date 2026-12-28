import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../shared/widgets/app_card.dart';
import '../../../../shared/widgets/attachment_list.dart';
import '../../../leave/presentation/leave_labels.dart';
import '../../domain/performance.dart';

/// Hasil kerja yang sudah dikirim beserta keputusan HR.
class ReportCard extends StatelessWidget {
  const ReportCard({required this.report, this.onWithdraw, super.key});

  final PerformanceReport report;

  /// Kosong kalau sudah diperiksa HR.
  final VoidCallback? onWithdraw;

  @override
  Widget build(BuildContext context) => AppCard(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 8,
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 12,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(report.title, style: AppText.item),
                  Text(
                    formatShortDate(report.submittedAt),
                    style: AppText.caption,
                  ),
                ],
              ),
            ),
            leaveStatusTag(report.status),
          ],
        ),
        if (report.amountLabel case final label?)
          Text(label, style: AppText.title.copyWith(fontSize: 24)),
        Text(report.note, style: const TextStyle(fontSize: 15, height: 1.5)),
        if (report.files.isNotEmpty) AttachmentList(report.files),
        if (report.reviewNote case final note?)
          Text('Catatan HR: $note', style: AppText.caption),
        if (onWithdraw case final onWithdraw?)
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton(
              onPressed: onWithdraw,
              style: TextButton.styleFrom(foregroundColor: AppColors.danger),
              child: const Text('Tarik kembali'),
            ),
          ),
      ],
    ),
  );
}
