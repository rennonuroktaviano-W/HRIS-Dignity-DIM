import '../features/document/domain/employee_document.dart';
import '../features/facility/domain/facility.dart';
import '../features/medical/domain/medical_claim.dart';
import '../features/payslip/domain/payslip.dart';
import '../features/performance/domain/performance.dart';
import '../features/plan/domain/plan.dart';
import '../features/ticket/domain/ticket.dart';
import '../shared/models/attachment.dart';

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
    List<NewFile> files = const [],
  });

  Future<Ticket> replyTicket(
    int id,
    String body, {
    List<NewFile> files = const [],
  });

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

  /// Plan sendiri, urut dari hari yang paling awal.
  Future<List<Plan>> plans();

  /// Membuat plan baru, atau mengubah plan [id].
  Future<List<Plan>> savePlan(PlanDraft draft, {int? id});

  /// Menandai selesai, atau membukanya lagi.
  Future<List<Plan>> setPlanDone(
    int id, {
    required bool isDone,
    String? result,
  });

  Future<List<Plan>> deletePlan(int id);

  /// Barang kantor yang bisa dipinjam dan pinjaman sendiri.
  Future<FacilityOverview> facilities();

  Future<FacilityOverview> requestLoan(LoanDraft draft);

  /// Membatalkan pinjaman yang barangnya belum diterima.
  Future<FacilityOverview> cancelLoan(int id);

  Future<PerformanceOverview> performance();

  Future<PerformanceOverview> sendReport(PerformanceReportDraft draft);

  /// Menarik hasil kerja yang belum diperiksa HR.
  Future<PerformanceOverview> withdrawReport(int id);
}
