class Announcement {
  const Announcement({
    required this.id,
    required this.title,
    required this.summary,
    required this.paragraphs,
    required this.sender,
    required this.date,
    this.isRead = false,
  });

  final int id;
  final String title;
  final String summary;
  final List<String> paragraphs;
  final String sender;
  final DateTime date;
  final bool isRead;

  Announcement asRead() => Announcement(
    id: id,
    title: title,
    summary: summary,
    paragraphs: paragraphs,
    sender: sender,
    date: date,
    isRead: true,
  );
}
