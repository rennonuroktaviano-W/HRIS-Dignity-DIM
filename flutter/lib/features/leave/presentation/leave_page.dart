import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/refresh.dart';
import '../domain/leave_request.dart';
import 'leave_form_page.dart';
import 'leave_labels.dart';
import 'widgets/leave_balance_card.dart';

class LeavePage extends StatelessWidget {
  const LeavePage({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final year = state.now.year;
    final balance = state.leave.balances[year];
    final requests = state.leave.requests;
    int approvedDays(LeaveType type) => requests
        .where(
          (request) =>
              request.type == type &&
              request.status == LeaveStatus.approved &&
              request.start.year == year,
        )
        .fold(0, (total, request) => total + request.days);
    return AppPage(
      title: 'Cuti dan izin',
      onRefresh: () => refreshPage(context),
      spacing: 14,
      children: [
        if (balance != null) LeaveBalanceCard(year: year, balance: balance),
        AppButton(
          label: 'Ajukan cuti atau izin',
          icon: Icons.add_rounded,
          tone: ButtonTone.highlight,
          onPressed: () =>
              Navigator.of(context)
                  .push(AppRoutes.slide<void>(const LeaveFormPage())),
        ),
        Row(
          spacing: 10,
          children: [
            for (final (type, label, days) in [
              (
                LeaveType.annual,
                'Cuti dipakai',
                balance?.used ?? approvedDays(LeaveType.annual),
              ),
              (
                LeaveType.permit,
                LeaveType.permit.label,
                approvedDays(LeaveType.permit),
              ),
              (
                LeaveType.sick,
                LeaveType.sick.label,
                approvedDays(LeaveType.sick),
              ),
            ])
              Expanded(
                child: _Used(type: type, label: label, days: days),
              ),
          ],
        ),
        const Padding(
          padding: EdgeInsets.only(top: 6),
          child: Text('Pengajuan kamu', style: AppText.section),
        ),
        if (requests.isEmpty)
          const AppTile(
            title: 'Belum ada pengajuan',
            subtitle: 'Cuti dan izinmu akan muncul di sini.',
          )
        else
          TileGroup(
            children: [
              for (final request in requests)
                AppTile(
                  icon: leaveIcon(request.type),
                  title: '${request.type.label}, ${request.days} hari',
                  subtitle: [
                    formatRange(request.start, request.end),
                    if (request.reviewNote case final note?)
                      'Catatan HR: $note',
                  ].join('\n'),
                  trailing: leaveStatusTag(request.status),
                ),
            ],
          ),
      ],
    );
  }
}

/// Jumlah hari yang sudah dipakai tahun ini.
class _Used extends StatelessWidget {
  const _Used({required this.type, required this.label, required this.days});

  final LeaveType type;
  final String label;
  final int days;

  @override
  Widget build(BuildContext context) => Semantics(
    label: '$label $days hari',
    excludeSemantics: true,
    child: AppCard(
      radius: 22,
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: 6,
        children: [
          Row(
            children: [
              Icon(leaveIcon(type), size: 20),
              const Spacer(),
              Text('$days', style: AppText.title.copyWith(fontSize: 22)),
            ],
          ),
          Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: AppText.caption,
          ),
        ],
      ),
    ),
  );
}
