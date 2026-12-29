import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/hero_card.dart';
import '../../../shared/widgets/popups.dart';
import '../domain/facility.dart';
import 'facility_labels.dart';
import 'widgets/loan_steps.dart';

/// Perjalanan satu pinjaman, dari diajukan sampai barangnya kembali.
class LoanDetailPage extends StatefulWidget {
  const LoanDetailPage({required this.loan, super.key});

  final FacilityLoan loan;

  @override
  State<LoanDetailPage> createState() => _LoanDetailPageState();
}

class _LoanDetailPageState extends State<LoanDetailPage> with FormSubmit {
  Future<void> _cancel() async {
    final loan = widget.loan;
    final confirmed = await confirm(
      context,
      title: 'Batalkan pinjaman ini?',
      message: '${loan.quantity} unit ${loan.name}',
      action: 'Ya, batalkan',
      isDanger: true,
    );
    if (!confirmed || !mounted) return;
    await submit(
      (state) => state.ask((services) => services.cancelLoan(loan.id)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final loan = widget.loan;
    final now = AppStateScope.of(context).now;
    final (tone, message) = switch (loan.status) {
      LoanStatus.pending => (Tone.info, 'HR sedang memeriksa pengajuanmu'),
      LoanStatus.approved => (
        Tone.info,
        'Ambil barangnya di HR mulai ${formatShortDate(loan.borrowOn)}',
      ),
      LoanStatus.borrowed => (
        loan.isLate ? Tone.danger : Tone.warning,
        returnReminder(loan, now),
      ),
      LoanStatus.returned => (Tone.success, 'Barangnya sudah diterima HR'),
      LoanStatus.rejected => (Tone.danger, 'HR menolak pinjaman ini'),
      LoanStatus.cancelled => (Tone.neutral, 'Kamu membatalkan pinjaman ini'),
    };
    return AppPage(
      title: 'Status pinjaman',
      subtitle: formatRange(loan.borrowOn, loan.returnOn),
      showBack: true,
      spacing: 14,
      bottom: loan.status.canCancel
          ? AppButton(
              label: 'Batalkan pinjaman',
              tone: ButtonTone.danger,
              isBusy: isSending,
              onPressed: _cancel,
            )
          : null,
      children: [
        HeroCard(
          child: Row(
            spacing: 14,
            children: [
              IconTile(facilityIcon(loan.icon), tone: Tone.highlight, size: 56),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      loan.name,
                      style: HeroCard.heading.copyWith(fontSize: 20),
                    ),
                    Text('${loan.quantity} unit, ${loan.purpose}'),
                  ],
                ),
              ),
            ],
          ),
        ),
        AppCard(
          color: tone.background,
          radius: 22,
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
          child: Text(
            message,
            style: AppText.item.copyWith(color: tone.foreground),
          ),
        ),
        if (loan.reviewNote case final note?)
          AppTile(title: 'Catatan HR', subtitle: note),
        LoanSteps(loan: loan),
      ],
    );
  }
}
