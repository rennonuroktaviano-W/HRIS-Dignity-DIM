import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/validators.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/date_field.dart';
import '../../../shared/widgets/form_submit.dart';
import '../domain/visit.dart';

class VisitFormPage extends StatefulWidget {
  const VisitFormPage({super.key});

  @override
  State<VisitFormPage> createState() => _VisitFormPageState();
}

class _VisitFormPageState extends State<VisitFormPage> with FormSubmit {
  static const _maxDaysAhead = 90;

  final _formKey = GlobalKey<FormState>();
  final _client = TextEditingController();
  final _address = TextEditingController();
  final _purpose = TextEditingController();
  DateTime? _date;
  bool _checked = false;

  @override
  void dispose() {
    _client.dispose();
    _address.dispose();
    _purpose.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final today = dateOnly(AppStateScope.read(context).now);
    final picked = await showDatePicker(
      context: context,
      firstDate: today,
      lastDate: DateTime(today.year, today.month, today.day + _maxDaysAhead),
      initialDate: _date ?? today,
    );
    if (picked != null && mounted) setState(() => _date = picked);
  }

  Future<void> _send() async {
    setState(() => _checked = true);
    final date = _date;
    if (!_formKey.currentState!.validate() || date == null) return;
    await submit(
      (state) => state.ask(
        (services) => services.planVisit(
          VisitDraft(
            date: date,
            client: _client.text.trim(),
            address: _address.text.trim(),
            purpose: _purpose.text.trim(),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final dateMissing = _checked && _date == null;
    return Form(
      key: _formKey,
      autovalidateMode: AutovalidateMode.onUserInteractionIfError,
      child: AppPage(
        title: 'Tambah kunjungan',
        showBack: true,
        spacing: 16,
        bottom: AppButton(
          label: 'Simpan rencana',
          isBusy: isSending,
          onPressed: _send,
        ),
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DateField(
                label: 'Tanggal kunjungan',
                value: _date,
                hasError: dateMissing,
                onTap: _pickDate,
              ),
              FieldError(dateMissing ? 'Pilih tanggal kunjungan' : null),
            ],
          ),
          AppField(
            label: 'Nama nasabah',
            controller: _client,
            fill: AppColors.surface,
            capitalization: TextCapitalization.words,
            validator: requiredText('Isi nama nasabah', 150),
          ),
          AppField(
            label: 'Alamat',
            controller: _address,
            fill: AppColors.surface,
            maxLines: 2,
            capitalization: TextCapitalization.words,
            validator: requiredText('Isi alamat', 300),
          ),
          AppField(
            label: 'Tujuan kunjungan',
            hint: 'Contoh: perpanjangan polis',
            controller: _purpose,
            fill: AppColors.surface,
            maxLines: 2,
            autocorrect: true,
            capitalization: TextCapitalization.sentences,
            validator: requiredText('Isi tujuan kunjungan', 300),
          ),
        ],
      ),
    );
  }
}
