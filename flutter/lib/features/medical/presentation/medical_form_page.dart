import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/validators.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/date_field.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/option_chips.dart';
import '../../../shared/widgets/photo_field.dart';
import '../domain/medical_claim.dart';

class MedicalFormPage extends StatefulWidget {
  const MedicalFormPage({super.key});

  @override
  State<MedicalFormPage> createState() => _MedicalFormPageState();
}

class _MedicalFormPageState extends State<MedicalFormPage> with FormSubmit {
  static const _maxAmount = 1000000000;

  final _formKey = GlobalKey<FormState>();
  final _amount = TextEditingController();
  final _description = TextEditingController();

  MedicalType _type = MedicalType.outpatient;
  DateTime? _treatedOn;
  Uint8List? _receipt;

  /// Kolom yang belum diisi baru ditandai setelah tombol kirim ditekan.
  bool _checked = false;

  @override
  void dispose() {
    _amount.dispose();
    _description.dispose();
    super.dispose();
  }

  int get _amountValue => int.tryParse(_amount.text.replaceAll('.', '')) ?? 0;

  Future<void> _pickDate() async {
    final today = dateOnly(AppStateScope.read(context).now);
    final picked = await showDatePicker(
      context: context,
      firstDate: DateTime(today.year, today.month, today.day - 365),
      lastDate: today,
      initialDate: _treatedOn ?? today,
    );
    if (picked != null && mounted) setState(() => _treatedOn = picked);
  }

  Future<void> _send() async {
    setState(() => _checked = true);
    final (treatedOn, receipt) = (_treatedOn, _receipt);
    if (!_formKey.currentState!.validate() ||
        treatedOn == null ||
        receipt == null) {
      return;
    }
    await submit(
      (state) => state.ask(
        (services) => services.submitClaim(
          MedicalDraft(
            type: _type,
            treatedOn: treatedOn,
            amount: _amountValue,
            description: _description.text.trim(),
            receipt: receipt,
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final dateMissing = _checked && _treatedOn == null;
    return Form(
      key: _formKey,
      autovalidateMode: AutovalidateMode.onUserInteractionIfError,
      child: AppPage(
        title: 'Ajukan klaim',
        showBack: true,
        spacing: 16,
        bottom: AppButton(
          label: 'Kirim klaim',
          isBusy: isSending,
          onPressed: _send,
        ),
        children: [
          OptionChips(
            options: MedicalType.values,
            labelOf: (type) => type.label,
            selected: _type,
            onChanged: (type) => setState(() => _type = type),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DateField(
                label: 'Tanggal berobat',
                value: _treatedOn,
                hasError: dateMissing,
                onTap: _pickDate,
              ),
              FieldError(dateMissing ? 'Pilih tanggal berobat' : null),
            ],
          ),
          AppField(
            label: 'Biaya (Rp)',
            hint: 'Contoh: 250.000',
            controller: _amount,
            fill: AppColors.surface,
            keyboardType: TextInputType.number,
            inputFormatters: const [ThousandsFormatter()],
            validator: (_) => switch (_amountValue) {
              0 => 'Isi biaya',
              > _maxAmount => 'Biayanya terlalu besar',
              _ => null,
            },
          ),
          AppField(
            label: 'Keterangan',
            hint: 'Contoh: demam, periksa di klinik',
            controller: _description,
            fill: AppColors.surface,
            maxLines: 3,
            autocorrect: true,
            capitalization: TextCapitalization.sentences,
            validator: requiredText('Isi keterangan', 500),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              PhotoField(
                label: 'Tambah foto kuitansi',
                photo: _receipt,
                onChanged: (photo) => setState(() => _receipt = photo),
              ),
              FieldError(
                _checked && _receipt == null ? 'Tambahkan foto kuitansi' : null,
              ),
            ],
          ),
        ],
      ),
    );
  }
}
