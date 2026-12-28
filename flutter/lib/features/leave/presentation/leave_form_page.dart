import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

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
import '../../../shared/widgets/photo_field.dart';
import '../domain/leave_request.dart';
import 'leave_sent_page.dart';

class LeaveFormPage extends StatefulWidget {
  const LeaveFormPage({super.key});

  @override
  State<LeaveFormPage> createState() => _LeaveFormPageState();
}

class _LeaveFormPageState extends State<LeaveFormPage> {
  final _formKey = GlobalKey<FormState>();
  final _buttonKey = GlobalKey();
  final _reason = TextEditingController();

  LeaveType _type = LeaveType.annual;
  DateTime? _start;
  DateTime? _end;
  String? _dateError;

  Uint8List? _photo;
  bool _sending = false;

  @override
  void dispose() {
    _reason.dispose();
    super.dispose();
  }

  Future<void> _pickDate({required bool isStart}) async {
    final today = dateOnly(AppStateScope.read(context).now);
    // Sakit dan izin sering baru diajukan setelah harinya lewat.
    final earliest = _type == LeaveType.annual
        ? today
        : DateTime(today.year, today.month, today.day - 14);
    final first = isStart ? earliest : _start ?? earliest;
    final current = isStart ? _start : _end;
    final initial = current ?? (first.isAfter(today) ? first : today);
    final picked = await showDatePicker(
      context: context,
      firstDate: first,
      lastDate: DateTime(today.year + 1, 12, 31),
      initialDate: initial.isBefore(first) ? first : initial,
    );
    if (picked == null || !mounted) return;
    setState(() {
      _dateError = null;
      if (isStart) {
        _start = picked;
        if (_end?.isBefore(picked) ?? true) _end = picked;
      } else {
        _end = picked;
        _start ??= picked;
      }
    });
  }

  void _changeType(LeaveType type) {
    final today = dateOnly(AppStateScope.read(context).now);
    setState(() {
      _type = type;
      _dateError = null;
      if (type == LeaveType.annual && (_start?.isBefore(today) ?? false)) {
        _start = null;
        _end = null;
      }
    });
  }

  /// Jatah cuti di tahun yang dipilih.
  int? _available(AppState state) =>
      state.leave.balances[(_start ?? state.now).year]?.available;

  String? _validateDates(AppState state) {
    final (start, end) = (_start, _end);
    if (start == null || end == null) return 'Pilih tanggal mulai dan selesai';
    final days = state.leave.workdays(start, end);
    if (days == 0) return 'Tanggal yang dipilih bukan hari kerja';
    if (_type != LeaveType.annual) return null;
    if (start.year != end.year) {
      return 'Pisahkan pengajuan cuti untuk tahun yang berbeda';
    }
    final available = _available(state);
    return available != null && days > available
        ? 'Sisa cuti yang bisa dipakai $available hari'
        : null;
  }

  Future<void> _submit() async {
    if (_sending) return;
    final state = AppStateScope.read(context);
    final dateError = _validateDates(state);
    setState(() => _dateError = dateError);
    if (!_formKey.currentState!.validate() || dateError != null) return;

    FocusScope.of(context).unfocus();
    setState(() => _sending = true);
    try {
      await state.submitLeave(
        LeaveDraft(
          type: _type,
          start: _start!,
          end: _end!,
          reason: _reason.text.trim(),
          photo: _photo,
        ),
      );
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
        LeaveSentPage(request: state.leave.requests.first),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final days = switch ((_start, _end)) {
      (final start?, final end?) => state.leave.workdays(start, end),
      _ => null,
    };
    return Form(
      key: _formKey,
      autovalidateMode: AutovalidateMode.onUserInteractionIfError,
      child: AppPage(
        title: 'Ajukan cuti atau izin',
        showBack: true,
        spacing: 16,
        bottom: AppButton(
          key: _buttonKey,
          label: 'Kirim pengajuan',
          isBusy: _sending,
          onPressed: _submit,
        ),
        children: [
          _TypeSelector(selected: _type, onChanged: _changeType),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                spacing: 10,
                children: [
                  Expanded(
                    child: DateField(
                      label: 'Mulai',
                      value: _start,
                      hasError: _dateError != null,
                      onTap: () => _pickDate(isStart: true),
                    ),
                  ),
                  Expanded(
                    child: DateField(
                      label: 'Selesai',
                      value: _end,
                      hasError: _dateError != null,
                      onTap: () => _pickDate(isStart: false),
                    ),
                  ),
                ],
              ),
              FieldError(_dateError),
            ],
          ),
          AppField(
            label: 'Alasan',
            hint: 'Contoh: acara keluarga',
            controller: _reason,
            fill: AppColors.surface,
            maxLines: 4,
            autocorrect: true,
            capitalization: TextCapitalization.sentences,
            validator: (value) =>
                value == null || value.trim().isEmpty ? 'Isi alasan' : null,
          ),
          PhotoField(
            label: 'Tambah foto (opsional)',
            photo: _photo,
            onChanged: (photo) => setState(() => _photo = photo),
          ),
          AnimatedSize(
            duration: const Duration(milliseconds: 320),
            curve: Curves.easeOutCubic,
            child: days == null
                ? const SizedBox(width: double.infinity)
                : _Summary(
                    type: _type,
                    days: days,
                    available: _available(state) ?? 0,
                  ),
          ),
        ],
      ),
    );
  }
}

class _TypeSelector extends StatelessWidget {
  const _TypeSelector({required this.selected, required this.onChanged});

  final LeaveType selected;
  final ValueChanged<LeaveType> onChanged;

  @override
  Widget build(BuildContext context) {
    const types = LeaveType.values;
    return Material(
      color: AppColors.segment,
      borderRadius: BorderRadius.circular(18),
      child: Padding(
        padding: const EdgeInsets.all(4),
        child: SizedBox(
          height: 48,
          child: Stack(
            children: [
              AnimatedAlign(
                alignment: Alignment(
                  selected.index / (types.length - 1) * 2 - 1,
                  0,
                ),
                duration: Duration(
                  milliseconds: MediaQuery.disableAnimationsOf(context)
                      ? 0
                      : 380,
                ),
                curve: Curves.easeOutBack,
                child: FractionallySizedBox(
                  widthFactor: 1 / types.length,
                  heightFactor: 1,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: AppColors.navyBright,
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                ),
              ),
              Row(
                children: [
                  for (final type in types)
                    Expanded(
                      child: Semantics(
                        button: true,
                        selected: type == selected,
                        child: InkWell(
                          borderRadius: BorderRadius.circular(14),
                          onTap: () => onChanged(type),
                          child: Center(
                            child: Text(
                              type.label,
                              style: TextStyle(
                                fontSize: 15,
                                fontWeight: type == selected
                                    ? FontWeight.w700
                                    : FontWeight.w500,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Summary extends StatelessWidget {
  const _Summary({
    required this.type,
    required this.days,
    required this.available,
  });

  final LeaveType type;
  final int days;
  final int available;

  @override
  Widget build(BuildContext context) {
    final remaining = available - days;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: AppColors.warningSoft,
        borderRadius: BorderRadius.circular(18),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Wrap(
          alignment: WrapAlignment.spaceBetween,
          children: [
            Text(
              'Lama ${type.label.toLowerCase()}: $days hari kerja',
              style: const TextStyle(fontSize: 15, height: 1.45),
            ),
            if (type == LeaveType.annual && remaining >= 0)
              Text(
                'Sisa jadi $remaining hari',
                style: const TextStyle(
                  fontSize: 15,
                  height: 1.45,
                  fontWeight: FontWeight.w700,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
