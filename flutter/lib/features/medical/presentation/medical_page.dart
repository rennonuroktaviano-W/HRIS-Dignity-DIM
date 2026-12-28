import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/message.dart';
import '../../leave/domain/leave_request.dart';
import '../domain/medical_claim.dart';
import 'medical_form_page.dart';

class MedicalPage extends StatefulWidget {
  const MedicalPage({super.key});

  @override
  State<MedicalPage> createState() => _MedicalPageState();
}

class _MedicalPageState extends State<MedicalPage> {
  Future<void> _create(ValueChanged<List<MedicalClaim>> update) async {
    final claims = await Navigator.of(context)
        .push(AppRoutes.slide<List<MedicalClaim>>(const MedicalFormPage()));
    if (claims == null || !mounted) return;
    update(claims);
    showMessage(context, 'Klaim terkirim. HR akan memeriksanya.');
  }

  Future<void> _cancel(
    MedicalClaim claim,
    ValueChanged<List<MedicalClaim>> update,
  ) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Batalkan klaim ini?'),
        content: Text('${claim.type.label}, ${formatRupiah(claim.amount)}'),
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
    if (confirmed != true || !mounted) return;
    try {
      update(
        await AppStateScope.read(context)
            .ask((services) => services.cancelClaim(claim.id)),
      );
    } on ApiException catch (error) {
      if (mounted) showApiError(context, error);
    }
  }

  @override
  Widget build(BuildContext context) => LoadedPage<List<MedicalClaim>>(
    title: 'Medical',
    subtitle: 'Klaim biaya berobat',
    load: (state) => state.ask((services) => services.claims()),
    bottomBuilder: (_, update) =>
        AppButton(label: 'Ajukan klaim', onPressed: () => _create(update)),
    builder: (claims, update) => [
      if (claims.isEmpty)
        const AppTile(
          title: 'Belum ada klaim',
          subtitle: 'Siapkan foto kuitansi untuk mengajukan klaim.',
        ),
      for (final claim in claims)
        AppTile(
          title: '${claim.type.label}, ${formatRupiah(claim.amount)}',
          subtitle: [
            '${claim.description}, ${formatShortDate(claim.treatedOn)}',
            if (claim.approvedAmount case final amount?)
              'Disetujui ${formatRupiah(amount)}',
            if (claim.reviewNote case final note?) 'Catatan HR: $note',
            if (claim.status == LeaveStatus.pending) 'Ketuk untuk membatalkan',
          ].join('\n'),
          trailing: switch (claim.status) {
            LeaveStatus.approved => StatusTag.success(claim.status.label),
            LeaveStatus.pending => StatusTag.warning(claim.status.label),
            _ => StatusTag.neutral(claim.status.label),
          },
          onTap: claim.status == LeaveStatus.pending
              ? () => _cancel(claim, update)
              : null,
        ),
    ],
  );
}
