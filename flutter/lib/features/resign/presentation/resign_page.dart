import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/hero_card.dart';
import '../../../shared/widgets/message.dart';
import '../../../shared/widgets/refresh.dart';
import '../../leave/domain/leave_request.dart';
import '../../leave/presentation/leave_labels.dart';
import '../domain/resign_request.dart';
import 'resign_form_page.dart';

class ResignPage extends StatefulWidget {
  const ResignPage({super.key});

  @override
  State<ResignPage> createState() => _ResignPageState();
}

class _ResignPageState extends State<ResignPage> {
  bool _cancelling = false;

  Future<void> _cancel() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Batalkan pengajuan resign?'),
        content: const Text('Kamu bisa mengajukan lagi kapan saja.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Tidak jadi'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Ya, batalkan'),
          ),
        ],
      ),
    );
    if (!(confirmed ?? false) || !mounted) return;
    final state = AppStateScope.read(context);
    setState(() => _cancelling = true);
    try {
      await state.cancelResign();
    } on ApiException catch (error) {
      if (mounted) showApiError(context, error);
      // HR mungkin sudah memutuskan, jadi statusnya diperbarui.
      await state.refreshQuietly();
    }
    if (mounted) setState(() => _cancelling = false);
  }

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final active = state.activeResign;
    final history = [
      for (final request in state.resigns)
        if (request != active) request,
    ];
    return AppPage(
      title: 'Resign',
      showBack: true,
      onRefresh: () => refreshPage(context),
      spacing: 12,
      children: [
        _StatusCard(request: active),
        if (active == null)
          AppButton(
            label: 'Ajukan resign',
            onPressed: () =>
                Navigator.of(context)
                    .push(AppRoutes.slide<void>(const ResignFormPage())),
          )
        else if (active.status == LeaveStatus.pending)
          AppButton(
            label: 'Batalkan pengajuan',
            tone: ButtonTone.danger,
            isBusy: _cancelling,
            onPressed: _cancel,
          ),
        if (history.isNotEmpty)
          const Padding(
            padding: EdgeInsets.only(top: 14),
            child: Text('Riwayat pengajuan', style: AppText.section),
          ),
        for (final request in history)
          AppTile(
            title: 'Terakhir kerja ${formatShortDate(request.lastDay)}',
            subtitle: [
              'Diajukan ${formatDate(request.submittedAt)}',
              if (request.reviewNote case final note?) 'Catatan HR: $note',
            ].join('\n'),
            trailing: leaveStatusTag(request.status),
          ),
      ],
    );
  }
}

/// Pengajuan yang sedang berjalan, atau penjelasan kalau belum ada.
class _StatusCard extends StatelessWidget {
  const _StatusCard({required this.request});

  final ResignRequest? request;

  @override
  Widget build(BuildContext context) => HeroCard(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 6,
      children: switch (request) {
        final request? => [
          leaveStatusTag(request.status),
          const SizedBox(height: 14),
          const Text('Hari kerja terakhir'),
          Text(formatDate(request.lastDay), style: HeroCard.heading),
          const SizedBox(height: 6),
          Text('Alasan: ${request.reason}'),
          if (request.reviewNote case final note?) Text('Catatan HR: $note'),
        ],
        null => [
          const Icon(
            Icons.door_front_door_outlined,
            size: 40,
            color: Colors.white,
          ),
          const SizedBox(height: 8),
          Text('Mau mengundurkan diri?', style: HeroCard.heading),
          const Text(
            'Isi hari kerja terakhir dan alasanmu. '
            'HR akan memeriksa dan memberi keputusan di sini.',
          ),
        ],
      },
    ),
  );
}
