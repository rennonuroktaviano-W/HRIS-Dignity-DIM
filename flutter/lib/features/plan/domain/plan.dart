import '../../../shared/models/attachment.dart';

enum PlanCategory {
  visit('Kunjungan'),
  meeting('Rapat'),
  task('Tugas'),
  other('Lainnya');

  const PlanCategory(this.label);

  final String label;
}

/// Catatan rencana karyawan untuk satu hari.
class Plan {
  const Plan({
    required this.id,
    required this.date,
    required this.category,
    required this.title,
    this.time,
    this.place,
    this.note,
    this.isDone = false,
    this.result,
    this.files = const [],
  });

  final int id;
  final DateTime date;

  /// Jam mulai, misalnya 09:30. Kosong kalau kapan saja di hari itu.
  final String? time;
  final PlanCategory category;
  final String title;
  final String? place;
  final String? note;
  final bool isDone;

  /// Catatan setelah selesai.
  final String? result;
  final List<Attachment> files;

  String get timeLabel => time?.replaceFirst(':', '.') ?? 'Kapan saja';
}

class PlanDraft {
  const PlanDraft({
    required this.date,
    required this.category,
    required this.title,
    this.time,
    this.place,
    this.note,
    this.kept = const [],
    this.files = const [],
  });

  final DateTime date;
  final String? time;
  final PlanCategory category;
  final String title;
  final String? place;
  final String? note;

  /// Lampiran lama yang tetap dipakai.
  final List<Attachment> kept;
  final List<NewFile> files;
}
