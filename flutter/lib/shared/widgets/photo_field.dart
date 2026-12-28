import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/theme/app_colors.dart';
import '../../features/leave/domain/leave_request.dart';
import 'app_button.dart';
import 'message.dart';

/// Memilih satu foto dari kamera atau galeri.
class PhotoField extends StatefulWidget {
  const PhotoField({
    required this.label,
    required this.photo,
    required this.onChanged,
    super.key,
  });

  /// Tulisan tombol selama belum ada foto.
  final String label;
  final Uint8List? photo;

  /// Kosong berarti fotonya dihapus.
  final ValueChanged<Uint8List?> onChanged;

  @override
  State<PhotoField> createState() => _PhotoFieldState();
}

class _PhotoFieldState extends State<PhotoField> {
  static const _maxPhotoBytes = 5 * 1024 * 1024;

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
      showMessage(context, 'File harus berupa foto JPG, PNG, atau WebP.');
      return;
    }
    if (bytes.length > _maxPhotoBytes) {
      showMessage(context, 'Ukuran foto paling besar 5 MB.');
      return;
    }
    widget.onChanged(bytes);
  }

  @override
  Widget build(BuildContext context) => Row(
    spacing: 8,
    children: [
      if (widget.photo case final photo?)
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
      if (widget.photo != null)
        IconButton(
          tooltip: 'Hapus foto',
          onPressed: () => widget.onChanged(null),
          icon: const Icon(Icons.close_rounded),
        ),
    ],
  );

  Widget _picker() => PressScale(
    child: OutlinedButton.icon(
      onPressed: _pickPhoto,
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
      label: Text(widget.photo == null ? widget.label : 'Ganti foto'),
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
