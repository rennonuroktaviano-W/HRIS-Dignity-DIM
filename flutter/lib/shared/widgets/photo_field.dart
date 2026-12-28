import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/theme/app_colors.dart';
import 'entrance.dart';
import 'pick_file.dart';
import 'press_scale.dart';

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
  Future<void> _pickPhoto() async {
    final photo = await pickFile(context);
    if (photo != null && mounted) widget.onChanged(photo);
  }

  @override
  Widget build(BuildContext context) => Row(
    spacing: 8,
    children: [
      if (widget.photo case final photo?)
        Entrance(
          key: ValueKey(photo),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(22),
            child: Image.memory(
              photo,
              width: 60,
              height: 60,
              cacheWidth: 180,
              fit: BoxFit.cover,
              semanticLabel: 'Foto lampiran',
            ),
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
    hasSparks: true,
    child: OutlinedButton.icon(
      onPressed: _pickPhoto,
      style: OutlinedButton.styleFrom(
        foregroundColor: AppColors.primary,
        minimumSize: const Size.fromHeight(60),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        side: BorderSide(color: AppColors.primary, width: 2),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
        textStyle: const TextStyle(
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 15,
          fontWeight: FontWeight.w700,
        ),
      ),
      icon: const PressTilt(child: Icon(Icons.add_a_photo_rounded, size: 22)),
      label: Text(widget.photo == null ? widget.label : 'Ganti foto'),
    ),
  );
}
