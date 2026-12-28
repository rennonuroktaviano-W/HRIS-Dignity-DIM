import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../core/utils/formatters.dart';
import '../../../core/utils/validators.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/date_field.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/pick_file.dart';
import '../domain/employee_document.dart';

/// Dokumen di luar daftar, misalnya sertifikat, dengan nama bebas.
class DocumentFormPage extends StatefulWidget {
  const DocumentFormPage({super.key});

  @override
  State<DocumentFormPage> createState() => _DocumentFormPageState();
}

class _DocumentFormPageState extends State<DocumentFormPage> with FormSubmit {
  final _formKey = GlobalKey<FormState>();
  final _title = TextEditingController();
  Uint8List? _file;

  /// Kolom yang belum diisi baru ditandai setelah tombol simpan ditekan.
  bool _checked = false;

  @override
  void dispose() {
    _title.dispose();
    super.dispose();
  }

  Future<void> _pick() async {
    final file = await pickFile(context, allowPdf: true);
    if (file != null && mounted) setState(() => _file = file);
  }

  Future<void> _save() async {
    setState(() => _checked = true);
    final file = _file;
    if (!_formKey.currentState!.validate() || file == null) return;
    await submit(
      (state) => state.ask(
        (services) => services.saveDocument(
          DocumentDraft(
            type: DocumentType.other,
            title: _title.text.trim(),
            bytes: file,
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Form(
    key: _formKey,
    autovalidateMode: AutovalidateMode.onUserInteractionIfError,
    child: AppPage(
      title: 'Tambah dokumen',
      showBack: true,
      spacing: 16,
      bottom: AppButton(
        label: 'Simpan dokumen',
        isBusy: isSending,
        onPressed: _save,
      ),
      children: [
        AppField(
          label: 'Nama dokumen',
          hint: 'Contoh: Sertifikat AAJI',
          controller: _title,
          autocorrect: true,
          capitalization: TextCapitalization.sentences,
          validator: requiredText('Isi nama dokumen', 100),
        ),
        Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AppTile(
              icon: switch (_file) {
                null => Icons.upload_file_rounded,
                final file when isPdf(file) => Icons.picture_as_pdf_rounded,
                _ => Icons.image_rounded,
              },
              title: _file == null ? 'Pilih foto atau PDF' : 'Ganti file',
              subtitle: switch (_file) {
                null => 'Foto paling besar 5 MB, PDF 8 MB',
                final file =>
                  '${isPdf(file) ? 'PDF' : 'Foto'} '
                      '${formatFileSize(file.length)}',
              },
              onTap: _pick,
            ),
            FieldError(_checked && _file == null ? 'Pilih filenya dulu' : null),
          ],
        ),
      ],
    ),
  );
}
