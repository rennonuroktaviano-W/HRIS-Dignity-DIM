import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_notice.dart';
import '../../../shared/widgets/info_row.dart';
import '../../../shared/widgets/option_chips.dart';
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
        title: 'Absen luar kantor',
        showBack: true,
        spacing: 16,
        bottom: AppButton(
          label: 'Ambil selfie',
          icon: Icons.photo_camera_outlined,
          onPressed: _submit,
        ),
        children: [
          OptionTiles(
            options: OutsideWorkType.values,
            columns: 2,
            labelOf: (type) => type.label,
            iconOf: (type) => switch (type) {
              OutsideWorkType.field => Icons.work_outline_rounded,
              OutsideWorkType.home => Icons.home_outlined,
            },
            descriptionOf: (type) => switch (type) {
              OutsideWorkType.field => 'Di tempat klien atau proyek',
              OutsideWorkType.home => 'Sesuai jadwal WFH',
            },
            selected: _type,
            onChanged: (type) => setState(() => _type = type),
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
          AppCard(
            radius: 22,
            padding: const EdgeInsets.all(14),
            child: InfoRow(
              icon: Icons.location_on_outlined,
              title: 'Lokasi kamu tercatat',
              subtitle:
                  'Akurat sampai '
                  '${widget.location.fix.accuracy.ceil()} meter',
            ),
          ),
          const AppNotice('HR akan memeriksa absen ini.'),
        ],
      ),
    );
  }
}
