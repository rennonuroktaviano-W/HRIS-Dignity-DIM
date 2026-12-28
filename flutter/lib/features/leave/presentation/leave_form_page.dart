import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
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

  int? get _days => switch ((_start, _end)) {
    (final start?, final end?) => countWorkdays(start, end),
    _ => null,
  };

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

  String? _validateDates(int available) {
    final days = _days;
    if (days == null) return 'Pilih tanggal mulai dan selesai';
    if (days == 0) return 'Tanggal yang dipilih bukan hari kerja';
    if (_type == LeaveType.annual && days > available) {
      return 'Sisa cuti yang bisa dipakai $available hari';
    }
    return null;
  }

  void _submit() {
    final state = AppStateScope.read(context);
    final dateError = _validateDates(state.availableLeave);
    setState(() => _dateError = dateError);
    if (!_formKey.currentState!.validate() || dateError != null) return;

    final request = LeaveRequest(
      type: _type,
      start: _start!,
      end: _end!,
      days: _days!,
      reason: _reason.text.trim(),
      submittedAt: state.now,
      status: LeaveStatus.pending,
    );
    state.submitLeave(request);
    Navigator.of(context).pushReplacement(
      AppRoutes.reveal<void>(
        _buttonKey.currentContext!,
        LeaveSentPage(request: request),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final available = AppStateScope.of(context).availableLeave;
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
                    child: _DateField(
                      label: 'Mulai',
                      value: _start,
                      hasError: _dateError != null,
                      onTap: () => _pickDate(isStart: true),
                    ),
                  ),
                  Expanded(
                    child: _DateField(
                      label: 'Selesai',
                      value: _end,
                      hasError: _dateError != null,
                      onTap: () => _pickDate(isStart: false),
                    ),
                  ),
                ],
              ),
              if (_dateError case final error?)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 6, 16, 0),
                  child: Semantics(
                    liveRegion: true,
                    child: Text(
                      error,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.danger,
                      ),
                    ),
                  ),
                ),
            ],
          ),
          AppField(
            label: 'Alasan',
            hint: 'Contoh: acara keluarga',
            controller: _reason,
            fill: Colors.white,
            maxLines: 4,
            autocorrect: true,
            capitalization: TextCapitalization.sentences,
            validator: (value) =>
                value == null || value.trim().isEmpty ? 'Isi alasan' : null,
          ),
          _AttachmentButton(
            onTap: () => ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text(
                  'Lampiran bisa dipakai setelah server terhubung.',
                ),
              ),
            ),
          ),
          AnimatedSize(
            duration: const Duration(milliseconds: 320),
            curve: Curves.easeOutCubic,
            child: _days == null
                ? const SizedBox(width: double.infinity)
                : _Summary(type: _type, days: _days!, available: available),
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
                      color: Colors.white,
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

class _DateField extends StatelessWidget {
  const _DateField({
    required this.label,
    required this.value,
    required this.hasError,
    required this.onTap,
  });

  final String label;
  final DateTime? value;
  final bool hasError;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => PressScale(
    child: Material(
      color: Colors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: BorderSide(
          color: hasError ? AppColors.danger : Colors.white,
          width: 2,
        ),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: const TextStyle(fontSize: 12, color: AppColors.muted),
              ),
              Text(
                value == null ? 'Pilih' : formatShortDate(value!),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 16,
                  height: 1.45,
                  fontWeight: value == null ? FontWeight.w400 : FontWeight.w600,
                  color: value == null ? AppColors.muted : AppColors.navy,
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

class _AttachmentButton extends StatelessWidget {
  const _AttachmentButton({required this.onTap});

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => PressScale(
    child: OutlinedButton.icon(
      onPressed: onTap,
      style: OutlinedButton.styleFrom(
        alignment: Alignment.centerLeft,
        foregroundColor: AppColors.navy,
        minimumSize: const Size.fromHeight(60),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        side: const BorderSide(color: Color(0xFF9AAACB), width: 2),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
        textStyle: const TextStyle(
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 15,
          fontWeight: FontWeight.w600,
        ),
      ),
      icon: const Icon(Icons.attach_file_rounded, size: 22),
      label: const Text('Tambah lampiran (opsional)'),
    ),
  );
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
