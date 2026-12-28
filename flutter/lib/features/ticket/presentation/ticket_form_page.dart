import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/utils/validators.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/option_chips.dart';
import '../domain/ticket.dart';

class TicketFormPage extends StatefulWidget {
  const TicketFormPage({super.key});

  @override
  State<TicketFormPage> createState() => _TicketFormPageState();
}

class _TicketFormPageState extends State<TicketFormPage> with FormSubmit {
  final _formKey = GlobalKey<FormState>();
  final _subject = TextEditingController();
  final _body = TextEditingController();
  TicketCategory _category = TicketCategory.payroll;

  @override
  void dispose() {
    _subject.dispose();
    _body.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    if (!_formKey.currentState!.validate()) return;
    await submit(
      (state) => state.ask(
        (services) => services.createTicket(
          category: _category,
          subject: _subject.text.trim(),
          body: _body.text.trim(),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Form(
    key: _formKey,
    autovalidateMode: AutovalidateMode.onUserInteractionIfError,
    child: AppPage(
      title: 'Buat tiket',
      showBack: true,
      spacing: 16,
      bottom: AppButton(
        label: 'Kirim ke HR',
        isBusy: isSending,
        onPressed: _send,
      ),
      children: [
        OptionChips(
          options: TicketCategory.values,
          labelOf: (category) => category.label,
          selected: _category,
          onChanged: (category) => setState(() => _category = category),
        ),
        AppField(
          label: 'Judul',
          hint: 'Contoh: slip gaji belum muncul',
          controller: _subject,
          fill: AppColors.surface,
          autocorrect: true,
          capitalization: TextCapitalization.sentences,
          validator: requiredText('Isi judul', 150),
        ),
        AppField(
          label: 'Pertanyaan atau keluhan',
          controller: _body,
          fill: AppColors.surface,
          maxLines: 6,
          autocorrect: true,
          capitalization: TextCapitalization.sentences,
          validator: requiredText('Tulis pertanyaan atau keluhanmu', 2000),
        ),
      ],
    ),
  );
}
