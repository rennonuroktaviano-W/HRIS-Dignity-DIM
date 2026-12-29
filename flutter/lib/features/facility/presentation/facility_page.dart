import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/message.dart';
import '../domain/facility.dart';
import 'facility_labels.dart';
import 'loan_detail_page.dart';
import 'loan_form_page.dart';

class FacilityPage extends StatelessWidget {
  const FacilityPage({super.key});

  Future<void> _open(
    BuildContext context,
    Widget page,
    ValueChanged<FacilityOverview> update,
    String message,
  ) async {
    final result = await Navigator.of(context)
        .push(AppRoutes.open<FacilityOverview>(page));
    if (result == null || !context.mounted) return;
    update(result);
    showMessage(context, message);
  }

  @override
  Widget build(BuildContext context) => LoadedPage<FacilityOverview>(
    title: 'Pinjam barang',
    subtitle: 'Fasilitas kantor untuk pekerjaanmu',
    load: (state) => state.ask((services) => services.facilities()),
    bottomBuilder: (data, update) => data.items.isEmpty
        ? null
        : AppButton(
            label: 'Ajukan pinjaman',
            icon: Icons.add_rounded,
            onPressed: () => _open(
              context,
              LoanFormPage(items: data.items),
              update,
              'Pengajuan terkirim. HR akan memeriksanya.',
            ),
          ),
    builder: (data, update) {
      final now = AppStateScope.of(context).now;
      Widget tile(FacilityLoan loan) => AppTile(
        icon: facilityIcon(loan.icon),
        title: loan.name,
        subtitle: loan.status == LoanStatus.borrowed
            ? returnReminder(loan, now)
            : formatRange(loan.borrowOn, loan.returnOn),
        trailing: loanTag(loan),
        onTap: () => _open(
          context,
          LoanDetailPage(loan: loan),
          update,
          'Pinjaman dibatalkan.',
        ),
      );
      final active = data.loans.where((loan) => loan.status.isActive);
      final past = data.loans.where((loan) => !loan.status.isActive);
      return [
        const _Intro(),
        if (active.isNotEmpty) ...[
          const _Heading('Pinjaman saya'),
          for (final loan in active) tile(loan),
        ],
        if (past.isNotEmpty) ...[
          const _Heading('Riwayat'),
          for (final loan in past) tile(loan),
        ],
        if (data.items.isEmpty)
          const AppTile(
            title: 'Belum ada barang',
            subtitle: 'HR belum menambahkan barang yang bisa dipinjam.',
          )
        else if (data.loans.isEmpty)
          const AppTile(
            title: 'Belum ada pinjaman',
            subtitle: 'Pengajuan dan riwayatmu muncul di sini.',
          ),
      ];
    },
  );
}

class _Heading extends StatelessWidget {
  const _Heading(this.text);

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 6),
    child: Semantics(header: true, child: Text(text, style: AppText.section)),
  );
}

class _Intro extends StatelessWidget {
  const _Intro();

  @override
  Widget build(BuildContext context) => AppCard(
    color: AppColors.highlight,
    radius: 28,
    padding: const EdgeInsets.all(20),
    child: Row(
      spacing: 14,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: 4,
            children: [
              Text(
                'Butuh barang kantor?',
                style: AppText.title.copyWith(fontSize: 21),
              ),
              const Text(
                'Laptop, kamera, sampai ruang rapat',
                style: AppText.item,
              ),
            ],
          ),
        ),
        const Icon(Icons.inventory_2_outlined, size: 40, color: AppColors.text),
      ],
    ),
  );
}
