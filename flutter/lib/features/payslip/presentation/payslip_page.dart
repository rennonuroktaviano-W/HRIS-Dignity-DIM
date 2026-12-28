import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/open_link.dart';
import '../domain/payslip.dart';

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
      if (payslips.firstOrNull case final latest?)
        AppCard(
          radius: 32,
          padding: const EdgeInsets.all(22),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: 18,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Slip terbaru', style: AppText.caption),
                        Text(
                          formatMonth(latest.period),
                          style: AppText.title.copyWith(fontSize: 25),
                        ),
                        Text(
                          'PDF ${formatFileSize(latest.size)}',
                          style: AppText.caption,
                        ),
                      ],
                    ),
                  ),
                  const IconTile(
                    Icons.receipt_long_outlined,
                    tone: Tone.highlight,
                    size: 54,
                  ),
                ],
              ),
              AppButton(
                label: 'Buka slip',
                icon: Icons.open_in_new_rounded,
                onPressed: () => openLink(context, latest.file),
              ),
            ],
          ),
        ),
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
                title: formatMonth(payslip.period),
                subtitle: 'PDF ${formatFileSize(payslip.size)}',
                trailing: const Icon(Icons.open_in_new_rounded),
                onTap: () => openLink(context, payslip.file),
              ),
          ],
        ),
      ],
    ],
  );
}
