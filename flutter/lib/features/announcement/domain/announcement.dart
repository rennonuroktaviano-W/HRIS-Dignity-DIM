class Announcement {
  const Announcement({
    required this.title,
    required this.summary,
    required this.paragraphs,
    required this.sender,
    required this.date,
  });

  final String title;
  final String summary;
  final List<String> paragraphs;
  final String sender;
  final DateTime date;
}
