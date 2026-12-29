import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/open_link.dart';
import '../domain/payslip.dart';
import 'widgets/pay_slip_paper.dart';

class PayslipPage extends StatelessWidget {
  const PayslipPage({super.key});

  @override
  Widget build(BuildContext context) => LoadedPage<List<Payslip>>(
    title: 'Slip gaji',
    subtitle: 'Hanya kamu dan HR yang bisa membukanya',
    load: (state) => state.ask((services) => services.payslips()),
    builder: (payslips, _) => [
      if (payslips.isEmpty)
        const AppTile(
          title: 'Belum ada slip gaji',
          subtitle: 'Slip dari HR akan muncul di sini.',
        ),
      if (payslips.firstOrNull case final latest?) ..._detail(context, latest),
      if (payslips.length > 1) ...[
        const Padding(
          padding: EdgeInsets.only(top: 10),
          child: Text('Bulan lalu', style: AppText.section),
        ),
        TileGroup(
          children: [
            for (final payslip in payslips.skip(1))
              AppTile(
                icon: Icons.receipt_long_outlined,
                title: formatPayPeriod(payslip.start, payslip.end),
                subtitle: 'THP ${formatRupiah(payslip.takeHome)}',
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () =>
                    Navigator.of(context)
                        .push(AppRoutes.open<void>(_OldPayslipPage(payslip))),
              ),
          ],
        ),
      ],
    ],
  );
}

class _OldPayslipPage extends StatelessWidget {
  const _OldPayslipPage(this.payslip);

  final Payslip payslip;

  @override
  Widget build(BuildContext context) => AppPage(
    title: 'Slip gaji',
    subtitle: formatPayPeriod(payslip.start, payslip.end),
    showBack: true,
    spacing: 12,
    children: _detail(context, payslip),
  );
}

List<Widget> _detail(BuildContext context, Payslip payslip) => [
  AppCard(
    color: AppColors.tint,
    radius: 28,
    padding: const EdgeInsets.all(14),
    child: PaySlipPaper(payslip),
  ),
  AppButton(
    label: 'Simpan PDF',
    icon: Icons.download_rounded,
    onPressed: () => openLink(context, payslip.file),
  ),
];
