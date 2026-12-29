import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/validators.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/date_field.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/popups.dart';
import '../domain/facility.dart';
import 'facility_labels.dart';
import 'widgets/quantity_field.dart';

class LoanFormPage extends StatefulWidget {
  const LoanFormPage({required this.items, super.key});

  final List<FacilityItem> items;

  @override
  State<LoanFormPage> createState() => _LoanFormPageState();
}

class _LoanFormPageState extends State<LoanFormPage> with FormSubmit {
  static const _maxDays = 365;

  final _formKey = GlobalKey<FormState>();
  final _purpose = TextEditingController();

  FacilityItem? _item;
  int _quantity = 1;
  DateTime? _borrowOn;
  DateTime? _returnOn;

  /// Kolom yang belum diisi baru ditandai setelah tombol kirim ditekan.
  bool _checked = false;

  @override
  void dispose() {
    _purpose.dispose();
    super.dispose();
  }

  Future<void> _pickItem() async {
    final picked = await showChoices<FacilityItem>(
      context,
      (context) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 8,
        children: [
          for (final item in widget.items)
            AppTile(
              icon: facilityIcon(item.icon),
              title: item.name,
              subtitle: '${item.category}, ${stockLabel(item).toLowerCase()}',
              onTap: () => Navigator.pop(context, item),
            ),
        ],
      ),
    );
    if (picked == null || !mounted) return;
    setState(() {
      _item = picked;
      _quantity = _quantity.clamp(1, picked.stock);
    });
  }

  Future<void> _pickDate({required bool isReturn}) async {
    final today = dateOnly(AppStateScope.read(context).now);
    final first = isReturn ? _borrowOn ?? today : today;
    final current = isReturn ? _returnOn : _borrowOn;
    final picked = await pickDate(
      context,
      firstDate: first,
      lastDate: DateTime(today.year, today.month, today.day + _maxDays),
      initialDate: current == null || current.isBefore(first) ? first : current,
    );
    if (picked == null || !mounted) return;
    setState(() {
      if (isReturn) {
        _returnOn = picked;
        return;
      }
      _borrowOn = picked;
      if (_returnOn?.isBefore(picked) ?? false) _returnOn = null;
    });
  }

  /// Stok hari ini sudah diketahui. Tanggal lain diperiksa server.
  String? _stockError() {
    final (item, borrowOn) = (_item, _borrowOn);
    if (item == null || borrowOn == null || _quantity <= item.available) {
      return null;
    }
    if (!isSameDay(borrowOn, AppStateScope.of(context).now)) return null;
    return item.available == 0
        ? 'Dipinjam semua hari ini. Pilih tanggal lain, ya.'
        : 'Hari ini hanya tersisa ${item.available} unit';
  }

  Future<void> _send() async {
    setState(() => _checked = true);
    final (item, borrowOn, returnOn) = (_item, _borrowOn, _returnOn);
    if (!_formKey.currentState!.validate() ||
        item == null ||
        borrowOn == null ||
        returnOn == null ||
        _stockError() != null) {
      return;
    }
    await submit(
      (state) => state.ask(
        (services) => services.requestLoan(
          LoanDraft(
            itemId: item.id,
            quantity: _quantity,
            borrowOn: borrowOn,
            returnOn: returnOn,
            purpose: _purpose.text.trim(),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final item = _item;
    return Form(
      key: _formKey,
      autovalidateMode: AutovalidateMode.onUserInteractionIfError,
      child: AppPage(
        title: 'Ajukan pinjaman',
        subtitle: 'HR yang memutuskan',
        showBack: true,
        spacing: 16,
        bottom: AppButton(
          label: 'Kirim pengajuan',
          icon: Icons.send_rounded,
          isBusy: isSending,
          onPressed: _send,
        ),
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              AppTile(
                icon: facilityIcon(item?.icon ?? ''),
                tone: item == null ? Tone.neutral : Tone.highlight,
                title: item?.name ?? 'Pilih barang',
                subtitle: item == null
                    ? 'Barang atau fasilitas yang mau dipinjam'
                    : stockLabel(item),
                trailing: item == null
                    ? const Icon(Icons.expand_more_rounded)
                    : Text(
                        'Ganti',
                        style: AppText.item.copyWith(color: AppColors.primary),
                      ),
                onTap: _pickItem,
              ),
              FieldError(_checked && item == null ? 'Pilih barangnya' : null),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              QuantityField(
                value: _quantity,
                max: item?.stock ?? 1,
                onChanged: (value) => setState(() => _quantity = value),
              ),
              FieldError(_stockError()),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                spacing: 10,
                children: [
                  Expanded(
                    child: DateField(
                      label: 'Tanggal pinjam',
                      value: _borrowOn,
                      hasError: _checked && _borrowOn == null,
                      onTap: () => _pickDate(isReturn: false),
                    ),
                  ),
                  Expanded(
                    child: DateField(
                      label: 'Rencana kembali',
                      value: _returnOn,
                      hasError: _checked && _returnOn == null,
                      onTap: () => _pickDate(isReturn: true),
                    ),
                  ),
                ],
              ),
              FieldError(
                _checked && (_borrowOn == null || _returnOn == null)
                    ? 'Pilih kedua tanggalnya'
                    : null,
              ),
            ],
          ),
          AppField(
            label: 'Keperluan',
            hint: 'Contoh: presentasi ke klien di Bandung',
            controller: _purpose,
            maxLines: 3,
            autocorrect: true,
            capitalization: TextCapitalization.sentences,
            validator: requiredText('Isi keperluannya', 200),
          ),
          const Text(
            'Kalau stoknya tidak cukup di tanggal itu, pengajuan tidak bisa '
            'dikirim.',
            style: AppText.caption,
          ),
        ],
      ),
    );
  }
}
