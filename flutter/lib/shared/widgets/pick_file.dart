import 'package:file_selector/file_selector.dart' as files;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';

import '../../features/document/domain/employee_document.dart';
import '../../features/leave/domain/leave_request.dart';
import 'message.dart';

const _megabyte = 1024 * 1024;
const _maxPhotoMegabytes = 5;
const _maxPdfMegabytes = 8;

enum _Source {
  camera(Icons.photo_camera_rounded, 'Ambil foto'),
  gallery(Icons.photo_library_rounded, 'Pilih dari galeri'),
  pdf(Icons.picture_as_pdf_rounded, 'Pilih file PDF');

  const _Source(this.icon, this.label);

  final IconData icon;
  final String label;
}

/// Meminta satu foto, atau juga PDF kalau [allowPdf]. Kosong kalau batal atau
/// filenya tidak bisa dipakai. Alasannya sudah ditampilkan.
Future<Uint8List?> pickFile(
  BuildContext context, {
  bool allowPdf = false,
}) async {
  FocusScope.of(context).unfocus();
  final source = await showModalBottomSheet<_Source>(
    context: context,
    showDragHandle: true,
    builder: (context) => _SourceSheet(allowPdf: allowPdf),
  );
  if (source == null) return null;

  final Uint8List? bytes;
  try {
    bytes = await (source == _Source.pdf ? _readPdf() : _readPhoto(source));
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
  if (bytes == null) return null;

  final problem = source == _Source.pdf
      ? _pdfProblem(bytes)
      : _photoProblem(bytes);
  if (problem == null) return bytes;
  if (context.mounted) showMessage(context, problem);
  return null;
}

Future<Uint8List?> _readPhoto(_Source source) async {
  // Foto kamera bisa lebih dari 5 MB, jadi dikecilkan dulu.
  final file = await ImagePicker().pickImage(
    source: source == _Source.camera ? ImageSource.camera : ImageSource.gallery,
    maxWidth: 1600,
    maxHeight: 1600,
    imageQuality: 80,
  );
  return file?.readAsBytes();
}

Future<Uint8List?> _readPdf() async {
  final file = await files.openFile(
    acceptedTypeGroups: const [
      files.XTypeGroup(
        label: 'PDF',
        extensions: ['pdf'],
        mimeTypes: ['application/pdf'],
        uniformTypeIdentifiers: ['com.adobe.pdf'],
      ),
    ],
  );
  return file?.readAsBytes();
}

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
  Widget build(BuildContext context) => SafeArea(
    child: Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (final source in _Source.values)
            if (allowPdf || source != _Source.pdf)
              ListTile(
                leading: Icon(source.icon),
                title: Text(source.label),
                onTap: () => Navigator.pop(context, source),
              ),
        ],
      ),
    ),
  );
}
