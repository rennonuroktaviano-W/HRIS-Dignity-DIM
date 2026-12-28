import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/info_row.dart';
import '../domain/attendance_proof.dart';
import 'selfie_page.dart';

/// Keterangan absen untuk kerja lapangan atau kerja dari rumah.
class OutsideFormPage extends StatefulWidget {
  const OutsideFormPage({required this.location, super.key});

  final LocationCheck location;

  @override
  State<OutsideFormPage> createState() => _OutsideFormPageState();
}

class _OutsideFormPageState extends State<OutsideFormPage> {
  final _formKey = GlobalKey<FormState>();

  // Saat absen pulang, isian mengikuti keterangan absen masuk.
  late final _previous = AppStateScope.read(context).outsideWork;
  late final _place = TextEditingController(text: _previous?.place);
  late final _note = TextEditingController(text: _previous?.note);
  late var _type = _previous?.type ?? OutsideWorkType.field;

  @override
  void dispose() {
    _place.dispose();
    _note.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;
    FocusScope.of(context).unfocus();
    Navigator.of(context).push(
      AppRoutes.slide<void>(
        SelfiePage(
          location: widget.location,
          outside: OutsideWork(
            type: _type,
            note: _note.text.trim(),
            place: _type == OutsideWorkType.field ? _place.text.trim() : null,
          ),
        ),
      ),
    );
  }

  FormFieldValidator<String> _required(String message) =>
      (value) => value == null || value.trim().isEmpty ? message : null;

  @override
  Widget build(BuildContext context) {
    final isField = _type == OutsideWorkType.field;
    return Form(
      key: _formKey,
      autovalidateMode: AutovalidateMode.onUserInteractionIfError,
      child: AppPage(
        title: 'Absen dari luar kantor',
        showBack: true,
        spacing: 16,
        bottom: AppButton(label: 'Ambil selfie', onPressed: _submit),
        children: [
          IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: 10,
              children: [
                for (final type in OutsideWorkType.values)
                  Expanded(
                    child: _TypeCard(
                      type: type,
                      selected: type == _type,
                      onTap: () => setState(() => _type = type),
                    ),
                  ),
              ],
            ),
          ),
          AnimatedSize(
            duration: const Duration(milliseconds: 320),
            curve: Curves.easeOutCubic,
            alignment: Alignment.topCenter,
            child: Column(
              spacing: 16,
              children: [
                if (isField)
                  AppField(
                    key: const ValueKey('tempat'),
                    label: 'Nama tempat',
                    hint: 'Contoh: PT Maju Bersama',
                    controller: _place,
                    fill: AppColors.surface,
                    capitalization: TextCapitalization.words,
                    validator: _required('Isi nama tempat'),
                  ),
                AppField(
                  key: const ValueKey('keterangan'),
                  label: isField ? 'Keperluan' : 'Rencana kerja hari ini',
                  hint: isField
                      ? 'Contoh: pasang mesin'
                      : 'Contoh: menyusun laporan bulanan',
                  controller: _note,
                  fill: AppColors.surface,
                  maxLines: 3,
                  autocorrect: true,
                  capitalization: TextCapitalization.sentences,
                  validator: _required(
                    isField ? 'Isi keperluan' : 'Isi rencana kerja',
                  ),
                ),
              ],
            ),
          ),
          DecoratedBox(
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: InfoRow(
                icon: Icons.location_on_outlined,
                title: 'Lokasi kamu tercatat',
                subtitle:
                    'Akurat sampai '
                    '${widget.location.fix.accuracy.ceil()} meter',
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _TypeCard extends StatelessWidget {
  const _TypeCard({
    required this.type,
    required this.selected,
    required this.onTap,
  });

  final OutsideWorkType type;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final (icon, description) = switch (type) {
      OutsideWorkType.field => (
        Icons.work_outline_rounded,
        'Di tempat klien atau proyek',
      ),
      OutsideWorkType.home => (Icons.home_outlined, 'Sesuai jadwal WFH'),
    };
    return Semantics(
      button: true,
      selected: selected,
      child: PressScale(
        child: Material(
          color: selected ? AppColors.accent : AppColors.surface,
          borderRadius: BorderRadius.circular(24),
          animationDuration: const Duration(milliseconds: 280),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 44,
                    height: 44,
                    decoration: BoxDecoration(
                      color: selected ? AppColors.navy : AppColors.navySoft,
                      borderRadius: BorderRadius.circular(15),
                    ),
                    child: Icon(
                      icon,
                      color: selected ? Colors.white : AppColors.silver,
                    ),
                  ),
                  const SizedBox(height: 18),
                  Text(
                    type.label,
                    style: TextStyle(
                      fontSize: 15,
                      height: 1.4,
                      fontWeight: FontWeight.w700,
                      color: selected ? AppColors.ink : AppColors.text,
                    ),
                  ),
                  Text(
                    description,
                    style: TextStyle(
                      fontSize: 13,
                      height: 1.4,
                      color: selected ? AppColors.navyLight : AppColors.muted,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
