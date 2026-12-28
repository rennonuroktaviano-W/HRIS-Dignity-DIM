import 'dart:typed_data';

import 'package:flutter/widgets.dart';

/// Foto atau PDF yang sudah tersimpan di server.
class Attachment {
  const Attachment({
    required this.id,
    required this.size,
    required this.file,
    this.name,
    this.photo,
  });

  final int id;

  /// Nama asli PDF.
  final String? name;

  /// Ukuran file dalam byte.
  final int size;

  /// Tautan sementara untuk membuka filenya.
  final Uri file;

  /// Kosong kalau filenya PDF.
  final ImageProvider? photo;
}

/// Foto atau PDF yang baru dipilih dan belum dikirim.
class NewFile {
  const NewFile({required this.name, required this.bytes, required this.isPdf});

  final String name;
  final Uint8List bytes;
  final bool isPdf;
}
