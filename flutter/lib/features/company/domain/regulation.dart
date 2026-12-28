/// Dokumen peraturan perusahaan dalam bentuk PDF.
class Regulation {
  const Regulation({
    required this.title,
    required this.size,
    required this.addedAt,
    required this.file,
  });

  final String title;

  /// Ukuran file dalam byte.
  final int size;
  final DateTime addedAt;

  /// Tautan sementara untuk membuka filenya.
  final Uri file;

  String get sizeLabel {
    const megabyte = 1024 * 1024;
    return size < megabyte
        ? '${(size / 1024).ceil()} KB'
        : '${(size / megabyte).toStringAsFixed(1).replaceAll('.', ',')} MB';
  }
}
