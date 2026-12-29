import '../../announcement/domain/announcement_comment.dart';

enum TicketCategory {
  payroll('Gaji'),
  attendance('Absen dan cuti'),
  benefit('Tunjangan'),
  document('Surat dan dokumen'),
  complaint('Keluhan'),
  other('Lainnya');

  const TicketCategory(this.label);

  final String label;
}

enum TicketStatus {
  open('Menunggu HR'),
  answered('Sudah dijawab'),
  closed('Dikunci');

  const TicketStatus(this.label);

  final String label;
}

/// Pertanyaan atau keluhan karyawan untuk HR.
class Ticket {
  const Ticket({
    required this.id,
    required this.category,
    required this.subject,
    required this.status,
    required this.updatedAt,
    this.messages = const [],
  });

  final int id;
  final TicketCategory category;
  final String subject;
  final TicketStatus status;
  final DateTime updatedAt;

  /// Dari yang paling lama. Kosong di daftar tiket.
  final List<AnnouncementComment> messages;
}
