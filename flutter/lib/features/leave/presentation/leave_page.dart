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
import '../domain/leave_request.dart';
import 'leave_form_page.dart';

class LeavePage extends StatelessWidget {
  const LeavePage({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    return AppPage(
      title: 'Cuti dan izin',
      spacing: 10,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: _QuotaCard(
            year: state.now.year,
            remaining: state.remainingLeave,
            pending: state.pendingLeave,
          ),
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
        for (final request in state.leaveRequests)
          AppTile(
            title: '${request.type.label}, ${request.days} hari',
            subtitle: formatRange(request.start, request.end),
            trailing: request.status == LeaveStatus.approved
                ? StatusTag.success(request.status.label)
                : StatusTag.warning(request.status.label),
          ),
      ],
    );
  }
}

class _QuotaCard extends StatelessWidget {
  const _QuotaCard({
    required this.year,
    required this.remaining,
    required this.pending,
  });

  final int year;
  final int remaining;
  final int pending;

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
                        value: remaining,
                        style: const TextStyle(
                          fontSize: 60,
                          height: 1.08,
                          fontWeight: FontWeight.w700,
                          letterSpacing: -2.4,
                          color: Colors.white,
                        ),
                      ),
                      const Text(
                        'dari ${AppState.yearlyLeave} hari',
                        style: TextStyle(fontSize: 16),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  _QuotaBar(remaining: remaining, pending: pending),
                  if (pending > 0) ...[
                    const SizedBox(height: 12),
                    Text(
                      '$pending hari menunggu persetujuan',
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
  const _QuotaBar({required this.remaining, required this.pending});

  final int remaining;
  final int pending;

  Color _color(int index) {
    if (index < remaining - pending) return AppColors.orange;
    if (index < remaining) return AppColors.sky;
    return const Color(0xFF294675);
  }

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.disableAnimationsOf(context);
    return TweenAnimationBuilder(
      tween: Tween<double>(begin: still ? 1 : 0, end: 1),
      duration: const Duration(milliseconds: 1100),
      builder: (_, value, _) => Row(
        spacing: 5,
        children: [
          for (var i = 0; i < AppState.yearlyLeave; i++)
            Expanded(
              child: Transform.scale(
                scale: Interval(
                  0.25 + i * 0.04,
                  0.55 + i * 0.04,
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
