import 'package:flutter/material.dart';

import '../../../core/utils/formatters.dart';
import '../../../core/utils/validators.dart';
import '../../../shared/models/attachment.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/attachments_field.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/option_chips.dart';
import '../domain/performance.dart';

/// Mengirim hasil kerja untuk target bulan ini, atau pekerjaan lain.
class ReportFormPage extends StatefulWidget {
  const ReportFormPage({required this.month, super.key});

  /// Kosong kalau HR belum membuat target.
  final PerformanceMonth? month;

  @override
  State<ReportFormPage> createState() => _ReportFormPageState();
}

class _ReportFormPageState extends State<ReportFormPage> with FormSubmit {
  final _formKey = GlobalKey<FormState>();
  final _title = TextEditingController();
  final _amount = TextEditingController();
  final _note = TextEditingController();
  late final List<PerformanceTarget> _targets =
      widget.month?.targets ?? const [];

  /// Kosong berarti pekerjaan di luar target.
  late PerformanceTarget? _target = _targets.firstOrNull;
  List<NewFile> _files = const [];

  @override
  void dispose() {
    _title.dispose();
    _amount.dispose();
    _note.dispose();
    super.dispose();
  }

  int get _amountValue => int.tryParse(_amount.text.replaceAll('.', '')) ?? 0;

  Future<void> _send() async {
    if (!_formKey.currentState!.validate()) return;
    final note = _note.text.trim();
    final draft = switch (_target) {
      final target? => PerformanceReportDraft.forTarget(
        target: target,
        amount: _amountValue,
        note: note,
        files: _files,
      ),
      null => PerformanceReportDraft.other(
        title: _title.text.trim(),
        note: note,
        files: _files,
      ),
    };
    await submit(
      (state) => state.ask((services) => services.sendReport(draft)),
    );
  }

  @override
  Widget build(BuildContext context) => Form(
    key: _formKey,
    autovalidateMode: AutovalidateMode.onUserInteractionIfError,
    child: AppPage(
      title: 'Kirim hasil kerja',
      subtitle: 'HR memeriksanya sebelum dihitung',
      showBack: true,
      spacing: 16,
      bottom: AppButton(
        label: 'Kirim ke HR',
        icon: Icons.send_rounded,
        isBusy: isSending,
        onPressed: _send,
      ),
      children: [
        if (_targets.isNotEmpty)
          OptionChips<PerformanceTarget?>(
            options: [..._targets, null],
            labelOf: (target) => target?.name ?? 'Pekerjaan lain',
            selected: _target,
            onChanged: (target) => setState(() => _target = target),
          ),
        if (_target case final target?)
          AppField(
            key: ValueKey(target.id),
            label: 'Jumlah (${target.unit})',
            hint: 'Contoh: 2',
            controller: _amount,
            keyboardType: TextInputType.number,
            inputFormatters: const [ThousandsFormatter()],
            validator: (_) => _amountValue == 0 ? 'Isi jumlahnya' : null,
          )
        else
          AppField(
            key: const ValueKey('title'),
            label: 'Nama pekerjaan',
            hint: 'Contoh: pelatihan agen baru',
            controller: _title,
            autocorrect: true,
            capitalization: TextCapitalization.sentences,
            validator: requiredText('Isi nama pekerjaan', 100),
          ),
        AppField(
          label: 'Ceritakan hasilnya',
          hint: 'Contoh: dua polis kesehatan dari Bogor',
          controller: _note,
          maxLines: 4,
          autocorrect: true,
          capitalization: TextCapitalization.sentences,
          validator: requiredText('Ceritakan hasil kerjamu', 1000),
        ),
        AttachmentsField(
          files: _files,
          onChanged: (files) => setState(() => _files = files),
        ),
      ],
    ),
  );
}
