import 'dart:typed_data';

/// Namanya sama dengan yang dipakai API.
enum DocumentType {
  cv('CV'),
  ktp('KTP'),
  kk('Kartu keluarga'),
  npwp('NPWP'),
  diploma('Ijazah'),
  bpjs('BPJS'),
  bankbook('Buku tabungan'),
  other('Dokumen lain');

  const DocumentType(this.label);

  final String label;

  /// Jenis yang diminta dari setiap karyawan, masing-masing satu file.
  static final List<DocumentType> required = [
    for (final type in values)
      if (type != other) type,
  ];
}

class EmployeeDocument {
  const EmployeeDocument({
    required this.id,
    required this.type,
    required this.size,
    required this.isPdf,
    required this.addedAt,
    required this.file,
    this.title,
  });

  final int id;
  final DocumentType type;

  /// Nama dokumen yang ditulis karyawan, khusus dokumen lain.
  final String? title;

  /// Ukuran file dalam byte.
  final int size;
  final bool isPdf;
  final DateTime addedAt;

  /// Tautan sementara untuk membuka filenya.
  final Uri file;

  String get name => title ?? type.label;
}

/// Dokumen yang belum dikirim.
class DocumentDraft {
  const DocumentDraft({required this.type, required this.bytes, this.title});

  final DocumentType type;
  final String? title;
  final Uint8List bytes;
}

/// Jenis file dilihat dari isinya, bukan dari namanya.
bool isPdf(Uint8List bytes) =>
    bytes.length > 5 && String.fromCharCodes(bytes, 0, 5) == '%PDF-';
