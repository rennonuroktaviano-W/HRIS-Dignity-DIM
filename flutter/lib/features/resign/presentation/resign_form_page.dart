import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/date_field.dart';
import '../../../shared/widgets/message.dart';
import '../../../shared/widgets/sent_page.dart';

class ResignFormPage extends StatefulWidget {
  const ResignFormPage({super.key});

  @override
  State<ResignFormPage> createState() => _ResignFormPageState();
}

class _ResignFormPageState extends State<ResignFormPage> {
  final _formKey = GlobalKey<FormState>();
  final _buttonKey = GlobalKey();
  final _reason = TextEditingController();

  DateTime? _lastDay;
  String? _dateError;
  bool _sending = false;

  @override
  void dispose() {
    _reason.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final today = dateOnly(AppStateScope.read(context).now);
    final picked = await showDatePicker(
      context: context,
      firstDate: today,
      lastDate: DateTime(today.year, today.month, today.day + 365),
      initialDate: _lastDay ?? today,
    );
    if (picked == null || !mounted) return;
    setState(() {
      _lastDay = picked;
      _dateError = null;
    });
  }

  Future<bool> _confirm(DateTime lastDay) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Kirim pengajuan resign?'),
        content: Text(
          'Hari kerja terakhirmu ${formatDate(lastDay)}. '
          'Kamu masih bisa membatalkannya sebelum diputuskan HR.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Belum'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Ya, kirim'),
          ),
        ],
      ),
    );
    return confirmed ?? false;
  }

  Future<void> _submit() async {
    if (_sending) return;
    final lastDay = _lastDay;
    setState(
      () => _dateError = lastDay == null ? 'Pilih hari kerja terakhir' : null,
    );
    if (!_formKey.currentState!.validate() || lastDay == null) return;
    FocusScope.of(context).unfocus();
    if (!await _confirm(lastDay) || !mounted) return;

    final state = AppStateScope.read(context);
    setState(() => _sending = true);
    try {
      await state.submitResign(lastDay: lastDay, reason: _reason.text.trim());
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() => _sending = false);
      showApiError(context, error);
      return;
    }
    if (!mounted) return;
    await Navigator.of(context).pushReplacement(
      AppRoutes.reveal<void>(
        _buttonKey.currentContext!,
        SentPage(
          title: 'Pengajuan terkirim',
          heading: 'Resign',
          description: 'Hari kerja terakhir ${formatDate(lastDay)}',
          sent: (
            title: 'Pengajuan dikirim',
            subtitle: formatDate(state.resigns.first.submittedAt),
          ),
          waiting: (
            title: 'Menunggu persetujuan',
            subtitle: 'HR akan memeriksa pengajuanmu',
          ),
          buttonLabel: 'Kembali',
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Form(
    key: _formKey,
    autovalidateMode: AutovalidateMode.onUserInteractionIfError,
    child: AppPage(
      title: 'Pengajuan resign',
      showBack: true,
      spacing: 16,
      bottom: AppButton(
        key: _buttonKey,
        label: 'Kirim pengajuan',
        isBusy: _sending,
        onPressed: _submit,
      ),
      children: [
        Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            DateField(
              label: 'Hari kerja terakhir',
              value: _lastDay,
              hasError: _dateError != null,
              onTap: _pickDate,
            ),
            FieldError(_dateError),
          ],
        ),
        AppField(
          label: 'Alasan',
          hint: 'Contoh: pindah ke luar kota',
          controller: _reason,
          fill: AppColors.surface,
          maxLines: 5,
          autocorrect: true,
          capitalization: TextCapitalization.sentences,
          validator: (value) => switch (value?.trim() ?? '') {
            '' => 'Isi alasan',
            final reason when reason.length > 500 =>
              'Alasan paling panjang 500 huruf',
            _ => null,
          },
        ),
      ],
    ),
  );
}
