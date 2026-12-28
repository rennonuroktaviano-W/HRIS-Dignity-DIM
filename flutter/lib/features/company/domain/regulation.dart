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
}
