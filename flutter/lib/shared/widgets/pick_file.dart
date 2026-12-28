import 'package:file_selector/file_selector.dart' as files;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/theme/app_colors.dart';
import '../../features/document/domain/employee_document.dart';
import '../../features/leave/domain/leave_request.dart';
import '../models/attachment.dart';
import 'app_tile.dart';
import 'entrance.dart';
import 'message.dart';
import 'popups.dart';

const _megabyte = 1024 * 1024;
const _maxPhotoMegabytes = 5;
const _maxPdfMegabytes = 8;

enum _Source {
  camera(Icons.photo_camera_rounded, Tone.success, 'Ambil foto'),
  gallery(Icons.photo_library_rounded, Tone.info, 'Pilih dari galeri'),
  pdf(Icons.picture_as_pdf_rounded, Tone.danger, 'Pilih file PDF');

  const _Source(this.icon, this.tone, this.label);

  final IconData icon;
  final Tone tone;
  final String label;
}

/// Isi file dari [pickAttachment].
Future<Uint8List?> pickFile(
  BuildContext context, {
  bool allowPdf = false,
}) async => (await pickAttachment(context, allowPdf: allowPdf))?.bytes;

/// Meminta satu foto, atau juga PDF kalau [allowPdf]. Kosong kalau batal atau
/// filenya tidak bisa dipakai. Alasannya sudah ditampilkan.
Future<NewFile?> pickAttachment(
  BuildContext context, {
  required bool allowPdf,
}) async {
  FocusScope.of(context).unfocus();
  final source = await showChoices<_Source>(
    context,
    (_) => _SourceSheet(allowPdf: allowPdf),
  );
  if (source == null) return null;

  final isPdf = source == _Source.pdf;
  final XFile? file;
  final Uint8List bytes;
  try {
    file = await (isPdf ? _openPdf() : _openPhoto(source));
    if (file == null) return null;
    bytes = await file.readAsBytes();
  } on PlatformException catch (error) {
    if (context.mounted) {
      showMessage(
        context,
        error.code.contains('access_denied')
            ? 'Izinkan kamera atau galeri di pengaturan HP.'
            : 'File tidak bisa dibuka. Coba file lain.',
      );
    }
    return null;
  }

  final problem = isPdf ? _pdfProblem(bytes) : _photoProblem(bytes);
  if (problem == null) {
    return NewFile(
      name: file.name.isEmpty ? (isPdf ? 'Dokumen.pdf' : 'Foto') : file.name,
      bytes: bytes,
      isPdf: isPdf,
    );
  }
  if (context.mounted) showMessage(context, problem);
  return null;
}

// Foto kamera bisa lebih dari 5 MB, jadi dikecilkan dulu.
Future<XFile?> _openPhoto(_Source source) => ImagePicker().pickImage(
  source: source == _Source.camera ? ImageSource.camera : ImageSource.gallery,
  maxWidth: 1600,
  maxHeight: 1600,
  imageQuality: 80,
);

Future<XFile?> _openPdf() => files.openFile(
  acceptedTypeGroups: const [
    files.XTypeGroup(
      label: 'PDF',
      extensions: ['pdf'],
      mimeTypes: ['application/pdf'],
      uniformTypeIdentifiers: ['com.adobe.pdf'],
    ),
  ],
);

String? _photoProblem(Uint8List bytes) {
  if (!isPhoto(bytes)) return 'File harus berupa foto JPG, PNG, atau WebP.';
  return bytes.length > _maxPhotoMegabytes * _megabyte
      ? 'Ukuran foto paling besar $_maxPhotoMegabytes MB.'
      : null;
}

String? _pdfProblem(Uint8List bytes) {
  if (!isPdf(bytes)) return 'File harus berupa PDF.';
  return bytes.length > _maxPdfMegabytes * _megabyte
      ? 'Ukuran PDF paling besar $_maxPdfMegabytes MB.'
      : null;
}

class _SourceSheet extends StatelessWidget {
  const _SourceSheet({required this.allowPdf});

  final bool allowPdf;

  @override
  Widget build(BuildContext context) => Column(
    spacing: 10,
    children: [
      for (final source in _Source.values)
        if (allowPdf || source != _Source.pdf)
          Entrance(
            index: source.index + 1,
            child: AppTile(
              icon: source.icon,
              tone: source.tone,
              title: source.label,
              onTap: () => Navigator.pop(context, source),
            ),
          ),
    ],
  );
}
