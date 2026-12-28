import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import '../models/attachment.dart';
import 'app_tile.dart';
import 'attachment_list.dart';
import 'entrance.dart';
import 'message.dart';
import 'pick_file.dart';

const maxAttachments = 3;

/// Memilih foto atau PDF sebagai lampiran, paling banyak [maxAttachments].
class AttachmentsField extends StatelessWidget {
  const AttachmentsField({
    required this.files,
    required this.onChanged,
    this.kept = const [],
    this.onKeptChanged,
    super.key,
  });

  final List<NewFile> files;
  final ValueChanged<List<NewFile>> onChanged;

  /// Lampiran yang sudah tersimpan sebelumnya.
  final List<Attachment> kept;
  final ValueChanged<List<Attachment>>? onKeptChanged;

  Future<void> _add(BuildContext context) async {
    final file = await pickAttachment(context, allowPdf: true);
    if (file != null && context.mounted) onChanged([...files, file]);
  }

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    spacing: 10,
    children: [
      PickedFiles(
        files: files,
        onChanged: onChanged,
        kept: kept,
        onKeptChanged: onKeptChanged,
      ),
      if (files.length + kept.length < maxAttachments)
        AppTile(
          icon: Icons.attach_file_rounded,
          title: 'Tambah lampiran',
          subtitle: 'Foto atau PDF, paling banyak $maxAttachments file',
          trailing: const Icon(Icons.add_rounded),
          onTap: () => _add(context),
        ),
    ],
  );
}

/// Lampiran yang siap dikirim. Tidak memakan tempat kalau kosong.
class PickedFiles extends StatelessWidget {
  const PickedFiles({
    required this.files,
    required this.onChanged,
    this.kept = const [],
    this.onKeptChanged,
    super.key,
  });

  final List<NewFile> files;
  final ValueChanged<List<NewFile>> onChanged;
  final List<Attachment> kept;
  final ValueChanged<List<Attachment>>? onKeptChanged;

  @override
  Widget build(BuildContext context) => files.isEmpty && kept.isEmpty
      ? const SizedBox.shrink()
      : Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            for (final file in kept)
              _Picked(
                key: ValueKey(file.id),
                name: file.name ?? 'Foto',
                size: file.size,
                photo: file.photo,
                onRemove: () => onKeptChanged?.call([
                  for (final item in kept)
                    if (item != file) item,
                ]),
              ),
            for (final file in files)
              _Picked(
                key: ObjectKey(file),
                name: file.name,
                size: file.bytes.length,
                photo: file.isPdf ? null : MemoryImage(file.bytes),
                onRemove: () => onChanged([
                  for (final item in files)
                    if (item != file) item,
                ]),
              ),
          ],
        );
}

/// Tombol lampiran kecil untuk kotak pesan.
class AttachButton extends StatelessWidget {
  const AttachButton({required this.files, required this.onChanged, super.key});

  final List<NewFile> files;
  final ValueChanged<List<NewFile>> onChanged;

  Future<void> _add(BuildContext context) async {
    if (files.length >= maxAttachments) {
      showMessage(context, 'Lampiran paling banyak $maxAttachments file.');
      return;
    }
    final file = await pickAttachment(context, allowPdf: true);
    if (file != null && context.mounted) onChanged([...files, file]);
  }

  @override
  Widget build(BuildContext context) => IconButton(
    tooltip: 'Tambah lampiran',
    onPressed: () => _add(context),
    style: IconButton.styleFrom(
      backgroundColor: AppColors.surface,
      foregroundColor: AppColors.primary,
      minimumSize: const Size.square(52),
    ),
    icon: const Icon(Icons.attach_file_rounded),
  );
}

class _Picked extends StatelessWidget {
  const _Picked({
    required this.name,
    required this.size,
    required this.photo,
    required this.onRemove,
    super.key,
  });

  final String name;
  final int size;
  final ImageProvider? photo;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) => Entrance(
    child: Stack(
      children: [
        Padding(
          padding: const EdgeInsets.only(top: 8, right: 8),
          child: switch (photo) {
            final photo? => ClipRRect(
              borderRadius: BorderRadius.circular(20),
              child: Image(
                image: ResizeImage(photo, width: 240, allowUpscaling: false),
                width: 80,
                height: 80,
                fit: BoxFit.cover,
                gaplessPlayback: true,
                semanticLabel: 'Foto lampiran',
                errorBuilder: (_, _, _) => Container(
                  width: 80,
                  height: 80,
                  color: AppColors.tint,
                  alignment: Alignment.center,
                  child: const Text('Foto', style: AppText.caption),
                ),
              ),
            ),
            null => PdfChip(name: name, size: size),
          },
        ),
        Positioned(
          top: 0,
          right: 0,
          child: IconButton.filled(
            tooltip: 'Lepas lampiran',
            onPressed: onRemove,
            style: IconButton.styleFrom(
              backgroundColor: AppColors.deep,
              foregroundColor: Colors.white,
              minimumSize: const Size.square(28),
              padding: EdgeInsets.zero,
              tapTargetSize: MaterialTapTargetSize.shrinkWrap,
            ),
            icon: const Icon(Icons.close_rounded, size: 17),
          ),
        ),
      ],
    ),
  );
}
