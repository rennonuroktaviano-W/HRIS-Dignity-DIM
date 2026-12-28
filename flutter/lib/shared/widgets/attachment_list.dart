import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../app/app_routes.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../models/attachment.dart';
import 'open_link.dart';
import 'press_scale.dart';

/// Lampiran yang bisa dibuka. Foto tampil di aplikasi, PDF di aplikasi lain.
class AttachmentList extends StatelessWidget {
  const AttachmentList(this.files, {this.isEnd = false, super.key});

  final List<Attachment> files;

  /// Rata kanan, untuk pesan sendiri.
  final bool isEnd;

  @override
  Widget build(BuildContext context) => Wrap(
    alignment: isEnd ? WrapAlignment.end : WrapAlignment.start,
    spacing: 8,
    runSpacing: 8,
    children: [
      for (final file in files)
        switch (file.photo) {
          final photo? => _photo(context, photo),
          null => _pdf(context, file),
        },
    ],
  );

  Widget _photo(BuildContext context, ImageProvider photo) => PressScale(
    radius: 22,
    child: Semantics(
      button: true,
      label: 'Buka foto lampiran',
      child: GestureDetector(
        onTap: () => openPhoto(context, photo),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(22),
          child: ColoredBox(
            color: AppColors.tint,
            child: Image(
              image: ResizeImage(photo, width: 330, allowUpscaling: false),
              width: 110,
              height: 110,
              fit: BoxFit.cover,
              gaplessPlayback: true,
              errorBuilder: (_, _, _) => const SizedBox.square(
                dimension: 110,
                child: Icon(
                  Icons.broken_image_outlined,
                  color: AppColors.muted,
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );

  Widget _pdf(BuildContext context, Attachment file) => PdfChip(
    name: file.name ?? 'Dokumen.pdf',
    size: file.size,
    onTap: () => openLink(context, file.file),
  );
}

/// PDF dengan nama dan ukurannya.
class PdfChip extends StatelessWidget {
  const PdfChip({
    required this.name,
    required this.size,
    this.onTap,
    super.key,
  });

  final String name;
  final int size;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => PressScale(
    radius: 20,
    isEnabled: onTap != null,
    child: Material(
      color: AppColors.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(color: AppColors.line),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(10, 9, 14, 9),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: 10,
            children: [
              const Icon(
                Icons.picture_as_pdf_rounded,
                size: 28,
                color: AppColors.danger,
              ),
              Flexible(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppText.item.copyWith(fontSize: 14),
                    ),
                    Text(formatFileSize(size), style: AppText.caption),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

/// Membuka foto satu layar penuh. Fotonya bisa dicubit untuk diperbesar.
void openPhoto(BuildContext context, ImageProvider photo) =>
    Navigator.of(context).push(AppRoutes.open<void>(_PhotoPage(photo)));

class _PhotoPage extends StatelessWidget {
  const _PhotoPage(this.photo);

  final ImageProvider photo;

  @override
  Widget build(BuildContext context) => AnnotatedRegion(
    value: SystemUiOverlayStyle.light,
    child: Scaffold(
      backgroundColor: AppColors.deep,
      body: Stack(
        fit: StackFit.expand,
        children: [
          InteractiveViewer(
            maxScale: 5,
            child: Image(
              image: photo,
              fit: BoxFit.contain,
              semanticLabel: 'Foto lampiran',
              errorBuilder: (_, _, _) => const Center(
                child: Text(
                  'Foto tidak bisa dimuat',
                  style: TextStyle(color: Colors.white),
                ),
              ),
            ),
          ),
          Positioned(
            top: MediaQuery.paddingOf(context).top + 14,
            left: 22,
            child: IconButton.filled(
              tooltip: 'Tutup foto',
              onPressed: () => Navigator.of(context).pop(),
              style: IconButton.styleFrom(
                backgroundColor: AppColors.surface,
                foregroundColor: AppColors.text,
                minimumSize: const Size.square(46),
              ),
              icon: const Icon(Icons.close_rounded),
            ),
          ),
        ],
      ),
    ),
  );
}
