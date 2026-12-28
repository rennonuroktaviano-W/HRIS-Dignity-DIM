import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/validators.dart';
import '../../../shared/models/attachment.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/attachments_field.dart';
import '../../../shared/widgets/date_field.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/option_chips.dart';
import '../../../shared/widgets/popups.dart';
import '../domain/plan.dart';

/// Menambah plan, atau mengubah [plan] yang sudah ada.
class PlanFormPage extends StatefulWidget {
  const PlanFormPage({required this.day, this.plan, super.key});

  final DateTime day;
  final Plan? plan;

  @override
  State<PlanFormPage> createState() => _PlanFormPageState();
}

class _PlanFormPageState extends State<PlanFormPage> with FormSubmit {
  static const _daysBack = 60;
  static const _daysAhead = 365;

  final _formKey = GlobalKey<FormState>();
  late final _title = TextEditingController(text: widget.plan?.title);
  late final _place = TextEditingController(text: widget.plan?.place);
  late final _note = TextEditingController(text: widget.plan?.note);
  late PlanCategory _category = widget.plan?.category ?? PlanCategory.visit;
  late DateTime _date = widget.plan?.date ?? widget.day;
  late String? _time = widget.plan?.time;
  late List<Attachment> _kept = widget.plan?.files ?? const [];
  List<NewFile> _files = const [];

  @override
  void dispose() {
    _title.dispose();
    _place.dispose();
    _note.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final today = dateOnly(AppStateScope.read(context).now);
    final first = DateTime(today.year, today.month, today.day - _daysBack);
    final last = DateTime(today.year, today.month, today.day + _daysAhead);
    final picked = await pickDate(
      context,
      firstDate: first,
      lastDate: last,
      initialDate: _date.isBefore(first) || _date.isAfter(last) ? today : _date,
    );
    if (picked != null && mounted) setState(() => _date = picked);
  }

  Future<void> _pickTime() async {
    final [hour, minute] = (_time ?? '09:00').split(':');
    final picked = await pickTime(
      context,
      TimeOfDay(hour: int.parse(hour), minute: int.parse(minute)),
    );
    if (picked == null || !mounted) return;
    String two(int value) => '$value'.padLeft(2, '0');
    setState(() => _time = '${two(picked.hour)}:${two(picked.minute)}');
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    String? optional(TextEditingController input) =>
        switch (input.text.trim()) {
          '' => null,
          final text => text,
        };
    await submit(
      (state) => state.ask(
        (services) => services.savePlan(
          PlanDraft(
            date: _date,
            time: _time,
            category: _category,
            title: _title.text.trim(),
            place: optional(_place),
            note: optional(_note),
            kept: _kept,
            files: _files,
          ),
          id: widget.plan?.id,
        ),
      ),
    );
  }

  static FormFieldValidator<String> _atMost(int max) =>
      (value) => (value?.trim().length ?? 0) > max
      ? 'Isian paling panjang $max huruf'
      : null;

  @override
  Widget build(BuildContext context) => Form(
    key: _formKey,
    autovalidateMode: AutovalidateMode.onUserInteractionIfError,
    child: AppPage(
      title: widget.plan == null ? 'Tambah plan' : 'Ubah plan',
      showBack: true,
      spacing: 16,
      bottom: AppButton(
        label: 'Simpan plan',
        isBusy: isSending,
        onPressed: _save,
      ),
      children: [
        OptionChips(
          options: PlanCategory.values,
          labelOf: (category) => category.label,
          selected: _category,
          onChanged: (category) => setState(() => _category = category),
        ),
        AppField(
          label: 'Mau ngapain?',
          hint: 'Contoh: ketemu Bu Rina bahas polis',
          controller: _title,
          autocorrect: true,
          capitalization: TextCapitalization.sentences,
          validator: requiredText('Isi nama plan', 150),
        ),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 10,
          children: [
            Expanded(
              child: DateField(
                label: 'Tanggal',
                value: _date,
                hasError: false,
                onTap: _pickDate,
              ),
            ),
            Expanded(
              child: PickerField(
                label: 'Jam (opsional)',
                icon: Icons.schedule_rounded,
                value: _time?.replaceFirst(':', '.'),
                onTap: _pickTime,
              ),
            ),
          ],
        ),
        if (_time != null)
          Align(
            alignment: Alignment.centerRight,
            child: TextButton(
              onPressed: () => setState(() => _time = null),
              child: const Text('Hapus jam'),
            ),
          ),
        AppField(
          label: 'Tempat (opsional)',
          hint: 'Contoh: Jalan Mawar 3, Bogor',
          controller: _place,
          capitalization: TextCapitalization.words,
          validator: _atMost(300),
        ),
        AppField(
          label: 'Catatan (opsional)',
          hint: 'Contoh: bawa brosur dan contoh polis',
          controller: _note,
          maxLines: 4,
          autocorrect: true,
          capitalization: TextCapitalization.sentences,
          validator: _atMost(2000),
        ),
        AttachmentsField(
          files: _files,
          onChanged: (files) => setState(() => _files = files),
          kept: _kept,
          onKeptChanged: (kept) => setState(() => _kept = kept),
        ),
      ],
    ),
  );
}
