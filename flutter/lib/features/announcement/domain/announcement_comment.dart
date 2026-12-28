import 'package:flutter/widgets.dart';

import '../../../shared/models/attachment.dart';

class AnnouncementComment {
  const AnnouncementComment({
    required this.id,
    required this.name,
    required this.body,
    required this.sentAt,
    this.position,
    this.picture,
    this.isHr = false,
    this.isMine = false,
    this.files = const [],
  });

  final int id;
  final String name;
  final String? position;
  final ImageProvider? picture;
  final bool isHr;

  /// Ditulis oleh pengguna aplikasi ini, jadi boleh dihapus.
  final bool isMine;
  final String body;
  final DateTime sentAt;

  /// Lampiran, khusus percakapan tiket.
  final List<Attachment> files;
}

/// Sebagian komentar, dari yang terbaru.
class CommentPage {
  const CommentPage({
    this.comments = const [],
    this.total = 0,
    this.hasMore = false,
  });

  final List<AnnouncementComment> comments;

  /// Jumlah seluruh komentar, termasuk yang belum dimuat.
  final int total;
  final bool hasMore;

  /// Halaman terbaru ini disambung dengan komentar lama dari [loaded].
  CommentPage continuedBy(CommentPage loaded) {
    if (!hasMore) return this;
    final last = comments.last.id;
    final older = loaded.comments.where((item) => item.id < last).toList();
    return CommentPage(
      comments: [...comments, ...older],
      total: total,
      hasMore: older.isEmpty || loaded.hasMore,
    );
  }

  /// Ditambah [older], halaman berikutnya yang lebih lama.
  CommentPage followedBy(CommentPage older) => CommentPage(
    comments: [...comments, ...older.comments],
    total: older.total,
    hasMore: older.hasMore,
  );
}
