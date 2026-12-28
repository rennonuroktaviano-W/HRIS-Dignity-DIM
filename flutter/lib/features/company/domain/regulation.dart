/// Peraturan perusahaan yang ditulis per bab, diunggah sebagai PDF, atau
/// keduanya.
class Regulation {
  const Regulation({
    required this.title,
    this.number,
    this.effectiveOn,
    this.chapters = const [],
    this.size,
    this.file,
  });

  final String title;

  /// Nomor dokumen dari HR.
  final String? number;
  final DateTime? effectiveOn;
  final List<RegulationChapter> chapters;

  /// Ukuran PDF dalam byte.
  final int? size;

  /// Tautan sementara untuk membuka PDF.
  final Uri? file;
}

class RegulationChapter {
  const RegulationChapter({required this.title, required this.articles});

  final String title;
  final List<RegulationArticle> articles;
}

class RegulationArticle {
  const RegulationArticle({
    required this.number,
    required this.title,
    required this.body,
  });

  /// Nomor pasal, berlanjut dari bab sebelumnya.
  final int number;
  final String title;
  final String body;
}
