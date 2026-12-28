import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/hero_card.dart';
import '../domain/performance.dart';

class PerformancePage extends StatefulWidget {
  const PerformancePage({super.key});

  @override
  State<PerformancePage> createState() => _PerformancePageState();
}

class _PerformancePageState extends State<PerformancePage> {
  /// Bulan yang sedang dilihat. Kosong berarti bulan ini.
  DateTime? _period;

  @override
  Widget build(BuildContext context) => LoadedPage<List<PerformanceMonth>>(
    title: 'Kinerja',
    subtitle: 'Target diatur oleh HR',
    load: (state) => state.ask((services) => services.performance()),
    builder: (months, _) {
      if (months.isEmpty) {
        return const [
          AppTile(
            title: 'Belum ada target',
            subtitle: 'Target dari HR akan muncul di sini.',
          ),
        ];
      }
      final shown = months.firstWhere(
        // HR bisa sudah menyiapkan target bulan depan.
        (month) => _period == null
            ? !month.period.isAfter(AppStateScope.read(context).now)
            : month.period == _period,
        orElse: () => months.first,
      );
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
    },
  );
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
