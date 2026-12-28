import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../domain/visit.dart';
import 'visit_form_page.dart';
import 'visit_report_page.dart';

class VisitPage extends StatefulWidget {
  const VisitPage({super.key});

  @override
  State<VisitPage> createState() => _VisitPageState();
}

class _VisitPageState extends State<VisitPage> {
  /// Formulirnya mengembalikan daftar terbaru.
  Future<void> _open(Widget page, ValueChanged<List<Visit>> update) async {
    final visits = await Navigator.of(context)
        .push(AppRoutes.slide<List<Visit>>(page));
    if (visits != null) update(visits);
  }

  @override
  Widget build(BuildContext context) {
    final today = dateOnly(AppStateScope.of(context).now);
    return LoadedPage<List<Visit>>(
      title: 'Kunjungan',
      subtitle: 'Rencana kunjungan ke nasabah',
      load: (state) => state.ask((services) => services.visits()),
      bottomBuilder: (_, update) => AppButton(
        label: 'Tambah kunjungan',
        icon: Icons.add_rounded,
        onPressed: () => _open(const VisitFormPage(), update),
      ),
      builder: (visits, update) {
        final planned = visits
            .where((visit) => visit.status == VisitStatus.planned)
            .toList();
        final reported = visits
            .where((visit) => visit.status != VisitStatus.planned)
            .toList();
        return [
          if (planned.isEmpty)
            const AppTile(
              title: 'Belum ada rencana',
              subtitle: 'Tambahkan nasabah yang mau kamu kunjungi.',
            ),
          for (final visit in planned)
            AppTile(
              icon: Icons.place_outlined,
              title: visit.client,
              subtitle: '${formatShortDate(visit.date)}\n${visit.purpose}',
              trailing: visit.date.isBefore(today)
                  ? const StatusTag.warning('Belum dilaporkan')
                  : visit.date == today
                  ? const StatusTag('Hari ini', Tone.highlight)
                  : const Icon(Icons.chevron_right_rounded),
              onTap: () => _open(VisitReportPage(visit: visit), update),
            ),
          if (reported.isNotEmpty)
            const Padding(
              padding: EdgeInsets.only(top: 14),
              child: Text('Riwayat kunjungan', style: AppText.section),
            ),
          for (final visit in reported)
            AppTile(
              icon: visit.status == VisitStatus.done
                  ? Icons.check_rounded
                  : Icons.close_rounded,
              tone: visit.status == VisitStatus.done
                  ? Tone.success
                  : Tone.neutral,
              title: visit.client,
              subtitle: [formatShortDate(visit.date), ?visit.result].join('\n'),
              trailing: visit.status == VisitStatus.done
                  ? StatusTag.success(visit.status.label)
                  : StatusTag.neutral(visit.status.label),
            ),
        ];
      },
    );
  }
}
