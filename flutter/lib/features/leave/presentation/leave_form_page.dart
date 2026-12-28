import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/message.dart';
import '../domain/leave_request.dart';
import 'leave_sent_page.dart';

class LeaveFormPage extends StatefulWidget {
  const LeaveFormPage({super.key});

  @override
  State<LeaveFormPage> createState() => _LeaveFormPageState();
}

class _LeaveFormPageState extends State<LeaveFormPage> {
  static const _maxPhotoBytes = 5 * 1024 * 1024;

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

  Future<void> _pickPhoto() async {
    FocusScope.of(context).unfocus();
    final source = await showModalBottomSheet<ImageSource>(
      context: context,
      showDragHandle: true,
      builder: (context) => const _PhotoSourceSheet(),
    );
    if (source == null) return;

    final Uint8List bytes;
    try {
      // Foto kamera bisa lebih dari 5 MB, jadi dikecilkan dulu.
      final file = await ImagePicker().pickImage(
        source: source,
        maxWidth: 1600,
        maxHeight: 1600,
        imageQuality: 80,
      );
      if (file == null) return;
      bytes = await file.readAsBytes();
    } on PlatformException catch (error) {
      if (!mounted) return;
      showMessage(
        context,
        error.code.contains('access_denied')
            ? 'Izinkan kamera atau galeri di pengaturan HP.'
            : 'Foto tidak bisa dibuka. Coba foto lain.',
      );
      return;
    }
    if (!mounted) return;
    if (!isPhoto(bytes)) {
      showMessage(context, 'Lampiran harus berupa foto JPG, PNG, atau WebP.');
      return;
    }
    if (bytes.length > _maxPhotoBytes) {
      showMessage(context, 'Ukuran foto paling besar 5 MB.');
      return;
    }
    setState(() => _photo = bytes);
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
          _PhotoButton(
            photo: _photo,
            onTap: _pickPhoto,
            onRemove: () => setState(() => _photo = null),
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

class _PhotoSourceSheet extends StatelessWidget {
  const _PhotoSourceSheet();

  @override
  Widget build(BuildContext context) => SafeArea(
    child: Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ListTile(
            leading: const Icon(Icons.photo_camera_rounded),
            title: const Text('Ambil foto'),
            onTap: () => Navigator.pop(context, ImageSource.camera),
          ),
          ListTile(
            leading: const Icon(Icons.photo_library_rounded),
            title: const Text('Pilih dari galeri'),
            onTap: () => Navigator.pop(context, ImageSource.gallery),
          ),
        ],
      ),
    ),
  );
}

class _PhotoButton extends StatelessWidget {
  const _PhotoButton({
    required this.photo,
    required this.onTap,
    required this.onRemove,
  });

  final Uint8List? photo;
  final VoidCallback onTap;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) => Row(
    spacing: 8,
    children: [
      if (photo case final photo?)
        ClipRRect(
          borderRadius: BorderRadius.circular(18),
          child: Image.memory(
            photo,
            width: 60,
            height: 60,
            cacheWidth: 180,
            fit: BoxFit.cover,
            semanticLabel: 'Foto lampiran',
          ),
        ),
      Expanded(child: _picker()),
      if (photo != null)
        IconButton(
          tooltip: 'Hapus foto',
          onPressed: onRemove,
          icon: const Icon(Icons.close_rounded),
        ),
    ],
  );

  Widget _picker() => PressScale(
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
      icon: const Icon(Icons.add_a_photo_rounded, size: 22),
      label: Text(photo == null ? 'Tambah foto (opsional)' : 'Ganti foto'),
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
