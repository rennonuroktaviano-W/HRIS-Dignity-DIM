import 'package:flutter/material.dart';

import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/open_link.dart';
import '../domain/payslip.dart';

class PayslipPage extends StatelessWidget {
  const PayslipPage({super.key});

  @override
  Widget build(BuildContext context) => LoadedPage<List<Payslip>>(
    title: 'Pay slip',
    subtitle: 'Hanya kamu dan HR yang bisa membukanya',
    load: (state) => state.ask((services) => services.payslips()),
    builder: (payslips, _) => [
      if (payslips.isEmpty)
        const AppTile(
          title: 'Belum ada slip gaji',
          subtitle: 'Slip dari HR akan muncul di sini.',
        ),
      for (final payslip in payslips)
        AppTile(
          icon: Icons.receipt_long_outlined,
          title: formatMonth(payslip.period),
          subtitle: 'PDF ${formatFileSize(payslip.size)}',
          trailing: const Icon(Icons.open_in_new_rounded),
          onTap: () => openLink(context, payslip.file),
        ),
    ],
  );
}
