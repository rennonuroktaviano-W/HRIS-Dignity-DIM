import '../../../shared/models/attachment.dart';

class Announcement {
  const Announcement({
    required this.id,
    required this.title,
    required this.summary,
    required this.paragraphs,
    required this.sender,
    required this.date,
    this.isRead = false,
    this.allowLikes = false,
    this.allowComments = false,
    this.likes = 0,
    this.isLiked = false,
    this.comments = 0,
    this.files = const [],
  });

  final int id;
  final String title;
  final String summary;
  final List<String> paragraphs;
  final String sender;
  final DateTime date;
  final bool isRead;

  /// Diatur HR untuk setiap pengumuman.
  final bool allowLikes;
  final bool allowComments;

  final int likes;

  /// Disukai oleh pengguna aplikasi ini.
  final bool isLiked;
  final int comments;
  final List<Attachment> files;

  Announcement copyWith({
    bool? isRead,
    int? likes,
    bool? isLiked,
    int? comments,
  }) => Announcement(
    id: id,
    title: title,
    summary: summary,
    paragraphs: paragraphs,
    sender: sender,
    date: date,
    isRead: isRead ?? this.isRead,
    allowLikes: allowLikes,
    allowComments: allowComments,
    likes: likes ?? this.likes,
    isLiked: isLiked ?? this.isLiked,
    comments: comments ?? this.comments,
    files: files,
  );

  /// Hasil di layar sebelum server menjawab.
  Announcement withLiked(bool liked) => liked == isLiked
      ? this
      : copyWith(isLiked: liked, likes: likes + (liked ? 1 : -1));

  /// Misalnya "12 suka, 3 komentar". Kosong kalau keduanya dimatikan.
  String get reactionLabel => [
    if (allowLikes) '$likes suka',
    if (allowComments) '$comments komentar',
  ].join(', ');
}
