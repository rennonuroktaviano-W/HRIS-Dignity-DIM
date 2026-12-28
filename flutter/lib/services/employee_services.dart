import '../features/document/domain/employee_document.dart';
import '../features/medical/domain/medical_claim.dart';
import '../features/payslip/domain/payslip.dart';
import '../features/performance/domain/performance.dart';
import '../features/ticket/domain/ticket.dart';
import '../features/visit/domain/visit.dart';

/// Layanan HR di menu lainnya. Datanya diambil saat halamannya dibuka.
///
/// Semua fungsi melempar `ApiException` kalau gagal.
abstract interface class EmployeeServices {
  /// Dari yang terakhir berubah.
  Future<List<Ticket>> tickets();

  /// Tiket beserta percakapannya.
  Future<Ticket> ticket(int id);

  Future<Ticket> createTicket({
    required TicketCategory category,
    required String subject,
    required String body,
  });

  Future<Ticket> replyTicket(int id, String body);

  /// Dari yang terbaru.
  Future<List<MedicalClaim>> claims();

  Future<List<MedicalClaim>> submitClaim(MedicalDraft draft);

  /// Membatalkan klaim yang belum diputuskan HR.
  Future<List<MedicalClaim>> cancelClaim(int id);

  /// Dari bulan terbaru.
  Future<List<Payslip>> payslips();

  /// Dokumen pribadi sendiri.
  Future<List<EmployeeDocument>> documents();

  /// Menyimpan dokumen. Selain dokumen lain, file lamanya diganti.
  Future<List<EmployeeDocument>> saveDocument(DocumentDraft draft);

  Future<List<EmployeeDocument>> deleteDocument(int id);

  /// Rencana yang belum dilaporkan ada di depan.
  Future<List<Visit>> visits();

  Future<List<Visit>> planVisit(VisitDraft draft);

  Future<List<Visit>> reportVisit(
    int id, {
    required bool isDone,
    required String result,
  });

  /// Dari bulan terbaru.
  Future<List<PerformanceMonth>> performance();
}
