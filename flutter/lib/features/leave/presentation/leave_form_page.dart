import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/date_field.dart';
import '../../../shared/widgets/message.dart';
import '../../../shared/widgets/option_chips.dart';
import '../../../shared/widgets/photo_field.dart';
import '../../../shared/widgets/popups.dart';
import '../domain/leave_request.dart';
import 'approver_page.dart';
import 'leave_labels.dart';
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
  LeaveApprover _sendTo = LeaveApprover.hr;
  Colleague? _approver;
  bool _approverMissing = false;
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
    final picked = await pickDate(
      context,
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

  Future<void> _pickApprover() async {
    FocusScope.of(context).unfocus();
    final picked = await Navigator.of(context)
        .push(AppRoutes.open<Colleague>(const ApproverPage()));
    if (picked == null || !mounted) return;
    setState(() {
      _approver = picked;
      _approverMissing = false;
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
    final approverMissing =
        _sendTo == LeaveApprover.employee && _approver == null;
    setState(() {
      _dateError = dateError;
      _approverMissing = approverMissing;
    });
    if (!_formKey.currentState!.validate() ||
        dateError != null ||
        approverMissing) {
      return;
    }

    FocusScope.of(context).unfocus();
    setState(() => _sending = true);
    try {
      await state.submitLeave(
        LeaveDraft(
          type: _type,
          start: _start!,
          end: _end!,
          reason: _reason.text.trim(),
          sendTo: _sendTo,
          approver: _sendTo == LeaveApprover.employee ? _approver : null,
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

  /// Head divisi, rekan pilihan, atau HR.
  Widget _recipient(LeaveOverview leave) {
    final head = leave.head;
    final isHead = leave.team?.division.isNotEmpty ?? false;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 8,
      children: [
        const Text('Kirim ke siapa?', style: AppText.item),
        OptionTiles(
          options: LeaveApprover.values,
          labelOf: (approver) => approver.label,
          iconOf: (approver) => switch (approver) {
            LeaveApprover.head => Icons.supervisor_account_outlined,
            LeaveApprover.employee => Icons.person_outline_rounded,
            LeaveApprover.hr => Icons.support_agent_rounded,
          },
          descriptionOf: (approver) => switch (approver) {
            LeaveApprover.head =>
              head?.name ?? (isHead ? 'Kamu head-nya' : 'Belum ada'),
            LeaveApprover.employee => 'Pilih rekan',
            LeaveApprover.hr => 'Tim HR kantor',
          },
          isEnabled: (approver) =>
              approver != LeaveApprover.head || head != null,
          selected: _sendTo,
          onChanged: (approver) => setState(() => _sendTo = approver),
        ),
        if (_sendTo == LeaveApprover.employee)
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              PickerField(
                label: 'Karyawan yang menyetujui',
                icon: Icons.person_outline_rounded,
                value: _approver?.name,
                hasError: _approverMissing,
                onTap: _pickApprover,
              ),
              FieldError(
                _approverMissing ? 'Pilih karyawan yang menyetujui' : null,
              ),
            ],
          ),
      ],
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
          OptionTiles(
            options: LeaveType.values,
            labelOf: (type) => type.label,
            iconOf: leaveIcon,
            selected: _type,
            onChanged: _changeType,
          ),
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
          _recipient(state.leave),
          AppField(
            label: 'Alasan',
            hint: 'Contoh: acara keluarga',
            controller: _reason,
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
        color: AppColors.highlightSoft,
        borderRadius: BorderRadius.circular(20),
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
