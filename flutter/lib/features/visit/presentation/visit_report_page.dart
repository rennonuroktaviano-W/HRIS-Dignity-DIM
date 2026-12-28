import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/validators.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/open_link.dart';
import '../domain/visit.dart';

/// Detail rencana sekaligus tempat melaporkan hasilnya.
class VisitReportPage extends StatefulWidget {
  const VisitReportPage({required this.visit, super.key});

  final Visit visit;

  @override
  State<VisitReportPage> createState() => _VisitReportPageState();
}

class _VisitReportPageState extends State<VisitReportPage> with FormSubmit {
  final _formKey = GlobalKey<FormState>();
  final _result = TextEditingController();

  @override
  void dispose() {
    _result.dispose();
    super.dispose();
  }

  Future<void> _send({required bool isDone}) async {
    if (!_formKey.currentState!.validate()) return;
    await submit(
      (state) => state.ask(
        (services) => services.reportVisit(
          widget.visit.id,
          isDone: isDone,
          result: _result.text.trim(),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final visit = widget.visit;
    final today = dateOnly(AppStateScope.of(context).now);
    final canFinish = !visit.date.isAfter(today);
    return Form(
      key: _formKey,
      autovalidateMode: AutovalidateMode.onUserInteractionIfError,
      child: AppPage(
        title: visit.client,
        subtitle: formatDayDate(visit.date),
        showBack: true,
        spacing: 12,
        children: [
          AppTile(
            icon: Icons.flag_outlined,
            title: visit.purpose,
            subtitle: 'Tujuan',
          ),
          AppTile(
            icon: Icons.map_outlined,
            title: visit.address,
            subtitle: 'Buka di peta',
            trailing: const Icon(Icons.open_in_new_rounded),
            onTap: () => openLink(context, mapLink(visit.address)),
          ),
          AppField(
            label: canFinish ? 'Hasil atau alasan batal' : 'Alasan batal',
            hint: canFinish ? 'Contoh: nasabah setuju perpanjang' : null,
            controller: _result,
            fill: AppColors.surface,
            maxLines: 5,
            autocorrect: true,
            capitalization: TextCapitalization.sentences,
            validator: requiredText(
              canFinish ? 'Isi hasil atau alasan batal' : 'Isi alasan batal',
              1000,
            ),
          ),
          if (canFinish)
            AppButton(
              label: 'Kunjungan selesai',
              isBusy: isSending,
              onPressed: () => _send(isDone: true),
            ),
          AppButton(
            label: 'Kunjungan batal',
            color: AppColors.dangerSoft,
            foreground: AppColors.danger,
            isBusy: isSending,
            onPressed: () => _send(isDone: false),
          ),
        ],
      ),
    );
  }
}
