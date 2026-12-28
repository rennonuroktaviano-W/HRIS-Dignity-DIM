import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/hero_card.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/message.dart';
import '../../../shared/widgets/popups.dart';
import '../../leave/domain/leave_request.dart';
import '../domain/performance.dart';
import 'report_form_page.dart';
import 'widgets/report_card.dart';

class PerformancePage extends StatefulWidget {
  const PerformancePage({super.key});

  @override
  State<PerformancePage> createState() => _PerformancePageState();
}

class _PerformancePageState extends State<PerformancePage> {
  /// Bulan yang sedang dilihat. Kosong berarti bulan ini.
  DateTime? _period;

  /// Bulan yang sedang berjalan. HR bisa sudah menyiapkan bulan depan.
  PerformanceMonth? _current(List<PerformanceMonth> months) {
    final now = AppStateScope.read(context).now;
    return months.where((month) => !month.period.isAfter(now)).firstOrNull;
  }

  Future<void> _send(
    PerformanceOverview overview,
    ValueChanged<PerformanceOverview> update,
  ) async {
    final result = await Navigator.of(context).push(
      AppRoutes.open<PerformanceOverview>(
        ReportFormPage(month: _current(overview.months)),
      ),
    );
    if (result != null) update(result);
  }

  Future<void> _withdraw(
    PerformanceReport report,
    ValueChanged<PerformanceOverview> update,
  ) async {
    final isSure = await confirm(
      context,
      title: 'Tarik hasil kerja ini?',
      message: 'HR tidak akan memeriksanya. Kamu bisa mengirim lagi nanti.',
      action: 'Ya, tarik',
      isDanger: true,
    );
    if (!isSure || !mounted) return;
    final state = AppStateScope.read(context);
    try {
      update(await state.ask((services) => services.withdrawReport(report.id)));
    } on ApiException catch (error) {
      if (mounted) showApiError(context, error);
    }
  }

  @override
  Widget build(BuildContext context) => LoadedPage<PerformanceOverview>(
    title: 'Kinerja',
    subtitle: 'Target dari HR dan hasil kerjamu',
    load: (state) => state.ask((services) => services.performance()),
    bottomBuilder: (overview, update) => AppButton(
      label: 'Kirim hasil kerja',
      icon: Icons.upload_rounded,
      onPressed: () => _send(overview, update),
    ),
    builder: (overview, update) => [
      ..._targets(overview.months),
      if (overview.reports.isNotEmpty)
        const Padding(
          padding: EdgeInsets.only(top: 14),
          child: Text('Hasil kerja yang kamu kirim', style: AppText.section),
        ),
      for (final report in overview.reports)
        ReportCard(
          report: report,
          onWithdraw: report.status == LeaveStatus.pending
              ? () => _withdraw(report, update)
              : null,
        ),
    ],
  );

  List<Widget> _targets(List<PerformanceMonth> months) {
    if (months.isEmpty) {
      return const [
        AppTile(
          title: 'Belum ada target',
          subtitle: 'Kamu tetap bisa mengirim hasil kerja ke HR.',
        ),
      ];
    }
    final shown =
        months.where((month) => month.period == _period).firstOrNull ??
        _current(months) ??
        months.first;
    return [
      HeroCard(
        patternSeed: 13,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(formatMonth(shown.period)),
            const SizedBox(height: 14),
            Text(
              '${shown.score}%',
              style: AppText.display.copyWith(
                fontSize: 52,
                color: Colors.white,
              ),
            ),
            const Text('Rata-rata pencapaian target'),
          ],
        ),
      ),
      for (final target in shown.targets) _TargetTile(target),
      if (months.length > 1)
        const Padding(
          padding: EdgeInsets.only(top: 14),
          child: Text('Bulan lain', style: AppText.section),
        ),
      for (final month in months)
        if (month != shown)
          AppTile(
            title: formatMonth(month.period),
            subtitle: '${month.targets.length} target',
            trailing: Text('${month.score}%', style: AppText.item),
            onTap: () => setState(() => _period = month.period),
          ),
    ];
  }
}

class _TargetTile extends StatelessWidget {
  const _TargetTile(this.target);

  final PerformanceTarget target;

  @override
  Widget build(BuildContext context) {
    final isReached = target.actual >= target.target;
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 9,
        children: [
          Row(
            spacing: 12,
            children: [
              Expanded(child: Text(target.name, style: AppText.item)),
              StatusTag(
                '${target.percent}%',
                isReached ? Tone.success : Tone.neutral,
              ),
            ],
          ),
          AppProgress(value: target.actual / target.target),
          Text(target.progressLabel, style: AppText.caption),
        ],
      ),
    );
  }
}
