import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/hero_card.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/message.dart';
import '../../leave/domain/leave_request.dart';
import '../../leave/presentation/leave_labels.dart';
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
    bottomBuilder: (_, update) => AppButton(
      label: 'Ajukan klaim',
      icon: Icons.add_rounded,
      onPressed: () => _create(update),
    ),
    builder: (claims, update) => [
      if (claims.isEmpty)
        const AppTile(
          title: 'Belum ada klaim',
          subtitle: 'Siapkan foto kuitansi untuk mengajukan klaim.',
        ),
      if (claims.isNotEmpty) _Total(claims),
      for (final claim in claims)
        AppTile(
          icon: medicalIcon(claim.type),
          title: '${claim.type.label}, ${formatRupiah(claim.amount)}',
          subtitle: [
            '${claim.description}, ${formatShortDate(claim.treatedOn)}',
            if (claim.approvedAmount case final amount?)
              'Disetujui ${formatRupiah(amount)}',
            if (claim.reviewNote case final note?) 'Catatan HR: $note',
            if (claim.status == LeaveStatus.pending) 'Ketuk untuk membatalkan',
          ].join('\n'),
          trailing: leaveStatusTag(claim.status),
          onTap: claim.status == LeaveStatus.pending
              ? () => _cancel(claim, update)
              : null,
        ),
    ],
  );
}

IconData medicalIcon(MedicalType type) => switch (type) {
  MedicalType.outpatient => Icons.medical_services_outlined,
  MedicalType.inpatient => Icons.local_hospital_outlined,
  MedicalType.medicine => Icons.medication_outlined,
  MedicalType.dental => Icons.sentiment_satisfied_rounded,
  MedicalType.glasses => Icons.visibility_outlined,
  MedicalType.maternity => Icons.child_friendly_outlined,
  MedicalType.other => Icons.healing_outlined,
};

/// Klaim yang disetujui dan yang masih diperiksa.
class _Total extends StatelessWidget {
  const _Total(this.claims);

  final List<MedicalClaim> claims;

  @override
  Widget build(BuildContext context) {
    final approved = claims
        .where((claim) => claim.status == LeaveStatus.approved)
        .fold(0, (sum, claim) => sum + (claim.approvedAmount ?? claim.amount));
    final pending = claims
        .where((claim) => claim.status == LeaveStatus.pending)
        .length;
    return HeroCard(
      patternSeed: 9,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Total klaim disetujui'),
          FittedBox(
            child: Text(
              formatRupiah(approved),
              style: HeroCard.heading.copyWith(fontSize: 34),
            ),
          ),
          const SizedBox(height: 10),
          Text(
            pending == 0
                ? 'Tidak ada klaim yang menunggu'
                : '$pending klaim sedang diperiksa HR',
          ),
        ],
      ),
    );
  }
}
