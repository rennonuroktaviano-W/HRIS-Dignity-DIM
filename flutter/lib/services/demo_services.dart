import '../features/announcement/domain/announcement_comment.dart';
import '../features/document/domain/employee_document.dart';
import '../features/leave/domain/leave_request.dart';
import '../features/medical/domain/medical_claim.dart';
import '../features/payslip/domain/payslip.dart';
import '../features/performance/domain/performance.dart';
import '../features/ticket/domain/ticket.dart';
import '../features/visit/domain/visit.dart';
import 'employee_services.dart';

/// Layanan contoh di memori. Isinya kembali semula setelah login lagi.
class DemoServices implements EmployeeServices {
  DemoServices(this._clock);

  final DateTime Function() _clock;
  int _lastId = 100;

  late List<Ticket> _tickets = [
    Ticket(
      id: 1,
      category: TicketCategory.document,
      subject: 'Surat keterangan kerja',
      status: TicketStatus.answered,
      updatedAt: DateTime(2026, 12, 22, 10, 5),
      messages: [
        AnnouncementComment(
          id: 1,
          name: 'Kamu',
          body: 'Saya butuh surat keterangan kerja untuk bank.',
          sentAt: DateTime(2026, 12, 22, 9, 12),
          isMine: true,
        ),
        AnnouncementComment(
          id: 2,
          name: 'Sari Wulandari',
          body: 'Suratnya bisa diambil besok di ruang HR.',
          sentAt: DateTime(2026, 12, 22, 10, 5),
          isHr: true,
        ),
      ],
    ),
  ];

  late List<MedicalClaim> _claims = [
    MedicalClaim(
      id: 1,
      type: MedicalType.dental,
      treatedOn: DateTime(2026, 12, 3),
      amount: 450000,
      description: 'Tambal gigi',
      status: LeaveStatus.approved,
      approvedAmount: 400000,
    ),
  ];

  late List<EmployeeDocument> _documents = [
    EmployeeDocument(
      id: 1,
      type: DocumentType.cv,
      size: 240000,
      isPdf: true,
      addedAt: DateTime(2026, 12, 14, 9),
      file: Uri.parse('https://contoh.test/cv.pdf'),
    ),
  ];

  late List<Visit> _visits = [
    Visit(
      id: 1,
      date: DateTime(2026, 12, 28),
      client: 'PT Contoh Makmur',
      address: 'Jalan Contoh 8, Jakarta',
      purpose: 'Menjelaskan produk asuransi kesehatan',
      status: VisitStatus.planned,
    ),
  ];

  @override
  Future<List<Ticket>> tickets() async => _tickets;

  @override
  Future<Ticket> ticket(int id) async =>
      _tickets.firstWhere((ticket) => ticket.id == id);

  @override
  Future<Ticket> createTicket({
    required TicketCategory category,
    required String subject,
    required String body,
  }) async {
    final ticket = Ticket(
      id: ++_lastId,
      category: category,
      subject: subject,
      status: TicketStatus.open,
      updatedAt: _clock(),
      messages: [_message(body)],
    );
    _tickets = [ticket, ..._tickets];
    return ticket;
  }

  @override
  Future<Ticket> replyTicket(int id, String body) async {
    final old = await ticket(id);
    final updated = Ticket(
      id: id,
      category: old.category,
      subject: old.subject,
      status: TicketStatus.open,
      updatedAt: _clock(),
      messages: [...old.messages, _message(body)],
    );
    _tickets = [
      updated,
      for (final ticket in _tickets)
        if (ticket.id != id) ticket,
    ];
    return updated;
  }

  AnnouncementComment _message(String body) => AnnouncementComment(
    id: ++_lastId,
    name: 'Kamu',
    body: body,
    sentAt: _clock(),
    isMine: true,
  );

  @override
  Future<List<MedicalClaim>> claims() async => _claims;

  @override
  Future<List<MedicalClaim>> submitClaim(MedicalDraft draft) async =>
      _claims = [
        MedicalClaim(
          id: ++_lastId,
          type: draft.type,
          treatedOn: draft.treatedOn,
          amount: draft.amount,
          description: draft.description,
          status: LeaveStatus.pending,
        ),
        ..._claims,
      ];

  @override
  Future<List<MedicalClaim>> cancelClaim(int id) async => _claims = [
    for (final claim in _claims)
      claim.id == id
          ? MedicalClaim(
              id: id,
              type: claim.type,
              treatedOn: claim.treatedOn,
              amount: claim.amount,
              description: claim.description,
              status: LeaveStatus.cancelled,
            )
          : claim,
  ];

  @override
  Future<List<Payslip>> payslips() async => [
    for (final month in [11, 10])
      Payslip(
        period: DateTime(2026, month),
        size: 180000,
        file: Uri.parse('https://contoh.test/slip-$month.pdf'),
      ),
  ];

  @override
  Future<List<EmployeeDocument>> documents() async => _documents;

  @override
  Future<List<EmployeeDocument>> saveDocument(DocumentDraft draft) async =>
      _documents = [
        for (final document in _documents)
          if (draft.type == DocumentType.other || document.type != draft.type)
            document,
        EmployeeDocument(
          id: ++_lastId,
          type: draft.type,
          title: draft.title,
          size: draft.bytes.length,
          isPdf: isPdf(draft.bytes),
          addedAt: _clock(),
          file: Uri.parse('https://contoh.test/dokumen-$_lastId'),
        ),
      ];

  @override
  Future<List<EmployeeDocument>> deleteDocument(int id) async => _documents = [
    for (final document in _documents)
      if (document.id != id) document,
  ];

  @override
  Future<List<Visit>> visits() async => _visits;

  @override
  Future<List<Visit>> planVisit(VisitDraft draft) async => _visits = [
    Visit(
      id: ++_lastId,
      date: draft.date,
      client: draft.client,
      address: draft.address,
      purpose: draft.purpose,
      status: VisitStatus.planned,
    ),
    ..._visits,
  ];

  @override
  Future<List<Visit>> reportVisit(
    int id, {
    required bool isDone,
    required String result,
  }) async => _visits = [
    for (final visit in _visits)
      visit.id == id
          ? Visit(
              id: id,
              date: visit.date,
              client: visit.client,
              address: visit.address,
              purpose: visit.purpose,
              status: isDone ? VisitStatus.done : VisitStatus.cancelled,
              result: result,
            )
          : visit,
  ];

  @override
  Future<List<PerformanceMonth>> performance() async => [
    PerformanceMonth(
      period: DateTime(2027),
      score: 0,
      targets: const [
        PerformanceTarget(
          name: 'Polis baru',
          unit: 'polis',
          target: 25,
          actual: 0,
        ),
      ],
    ),
    PerformanceMonth(
      period: DateTime(2026, 12),
      score: 72,
      targets: const [
        PerformanceTarget(
          name: 'Polis baru',
          unit: 'polis',
          target: 20,
          actual: 13,
        ),
        PerformanceTarget(
          name: 'Premi terkumpul',
          unit: 'rupiah',
          target: 50000000,
          actual: 39500000,
        ),
      ],
    ),
    PerformanceMonth(
      period: DateTime(2026, 11),
      score: 90,
      targets: const [
        PerformanceTarget(
          name: 'Polis baru',
          unit: 'polis',
          target: 20,
          actual: 18,
        ),
      ],
    ),
  ];
}
