import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/count_up.dart';
import '../../../shared/widgets/logo_arc.dart';
import '../../../shared/widgets/refresh.dart';
import '../domain/leave_request.dart';
import 'leave_form_page.dart';

class LeavePage extends StatelessWidget {
  const LeavePage({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final year = state.now.year;
    final balance = state.leave.balances[year];
    return AppPage(
      title: 'Cuti dan izin',
      onRefresh: () => refreshPage(context),
      spacing: 10,
      children: [
        if (balance != null)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: _QuotaCard(year: year, balance: balance),
          ),
        AppButton(
          label: 'Ajukan cuti atau izin',
          onPressed: () =>
              Navigator.of(context)
                  .push(AppRoutes.slide<void>(const LeaveFormPage())),
        ),
        const Padding(
          padding: EdgeInsets.only(top: 14, bottom: 2),
          child: Text('Pengajuan kamu', style: AppText.section),
        ),
        if (state.leave.requests.isEmpty)
          const AppTile(
            title: 'Belum ada pengajuan',
            subtitle: 'Cuti dan izinmu akan muncul di sini.',
          ),
        for (final request in state.leave.requests)
          AppTile(
            title: '${request.type.label}, ${request.days} hari',
            subtitle: [
              formatRange(request.start, request.end),
              if (request.reviewNote case final note?) 'Catatan HR: $note',
            ].join('\n'),
            trailing: switch (request.status) {
              LeaveStatus.approved => StatusTag.success(request.status.label),
              LeaveStatus.pending => StatusTag.warning(request.status.label),
              _ => StatusTag.neutral(request.status.label),
            },
          ),
      ],
    );
  }
}

class _QuotaCard extends StatelessWidget {
  const _QuotaCard({required this.year, required this.balance});

  final int year;
  final LeaveBalance balance;

  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(28),
    child: ColoredBox(
      color: AppColors.navy,
      child: Stack(
        children: [
          const Positioned(right: -80, top: -70, child: LogoArc(width: 230)),
          Padding(
            padding: const EdgeInsets.all(22),
            child: DefaultTextStyle.merge(
              style: const TextStyle(color: Colors.white),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Sisa cuti $year', style: const TextStyle(fontSize: 14)),
                  const SizedBox(height: 6),
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.baseline,
                    textBaseline: TextBaseline.alphabetic,
                    spacing: 8,
                    children: [
                      CountUp(
                        value: balance.remaining,
                        style: const TextStyle(
                          fontSize: 60,
                          height: 1.08,
                          fontWeight: FontWeight.w700,
                          letterSpacing: -2.4,
                          color: Colors.white,
                        ),
                      ),
                      Text(
                        'dari ${balance.quota} hari',
                        style: const TextStyle(fontSize: 16),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  _QuotaBar(balance),
                  if (balance.pending > 0) ...[
                    const SizedBox(height: 12),
                    Text(
                      '${balance.pending} hari menunggu persetujuan',
                      style: const TextStyle(fontSize: 14),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    ),
  );
}

class _QuotaBar extends StatelessWidget {
  const _QuotaBar(this.balance);

  final LeaveBalance balance;

  Color _color(int index) {
    if (index < balance.available) return AppColors.orange;
    if (index < balance.remaining) return AppColors.sky;
    return const Color(0xFF294675);
  }

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.disableAnimationsOf(context);
    return TweenAnimationBuilder(
      tween: Tween<double>(begin: still ? 1 : 0, end: 1),
      duration: const Duration(milliseconds: 1100),
      builder: (_, value, _) => Row(
        // Jatah yang banyak tetap muat di layar kecil.
        spacing: balance.quota > 15 ? 2 : 5,
        children: [
          for (var i = 0; i < balance.quota; i++)
            Expanded(
              child: Transform.scale(
                scale: Interval(
                  0.25 + i / balance.quota * 0.45,
                  0.55 + i / balance.quota * 0.45,
                  curve: Curves.easeOutBack,
                ).transform(value),
                child: Container(
                  height: 12,
                  decoration: BoxDecoration(
                    color: _color(i),
                    borderRadius: BorderRadius.circular(6),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
