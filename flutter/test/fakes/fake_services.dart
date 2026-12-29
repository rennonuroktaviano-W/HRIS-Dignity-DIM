import 'package:flutter/widgets.dart';
import 'package:hris_dignity_dim/features/announcement/domain/announcement_comment.dart';
import 'package:hris_dignity_dim/features/document/domain/employee_document.dart';
import 'package:hris_dignity_dim/features/facility/domain/facility.dart';
import 'package:hris_dignity_dim/features/leave/domain/leave_request.dart';
import 'package:hris_dignity_dim/features/medical/domain/medical_claim.dart';
import 'package:hris_dignity_dim/features/payslip/domain/payslip.dart';
import 'package:hris_dignity_dim/features/performance/domain/performance.dart';
import 'package:hris_dignity_dim/features/plan/domain/plan.dart';
import 'package:hris_dignity_dim/features/ticket/domain/ticket.dart';
import 'package:hris_dignity_dim/services/employee_services.dart';
import 'package:hris_dignity_dim/shared/models/attachment.dart';

/// Lampiran yang seolah sudah tersimpan di server.
List<Attachment> fakeAttachments(List<NewFile> files) => [
  for (final (index, file) in files.indexed)
    Attachment(
      id: DateTime.now().microsecondsSinceEpoch + index,
      name: file.isPdf ? file.name : null,
      size: file.bytes.length,
      file: Uri.parse('https://contoh.test/lampiran'),
      photo: file.isPdf ? null : MemoryImage(file.bytes),
    ),
];

/// Layanan palsu di memori, hanya untuk tes. Isinya kembali semula setelah login lagi.
class FakeServices implements EmployeeServices {
  FakeServices(this._clock);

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

  static const _items = [
    FacilityItem(
      id: 1,
      name: 'Laptop Lenovo',
      category: 'Elektronik',
      icon: 'laptop',
      stock: 5,
      available: 3,
    ),
    FacilityItem(
      id: 2,
      name: 'Mobil Avanza',
      category: 'Kendaraan',
      icon: 'car',
      stock: 1,
      available: 0,
    ),
  ];

  late List<FacilityLoan> _loans = [
    FacilityLoan(
      id: 1,
      name: 'Proyektor Epson',
      icon: 'projector',
      quantity: 1,
      borrowOn: DateTime(2026, 12, 21),
      returnOn: DateTime(2026, 12, 29),
      purpose: 'Pelatihan tim',
      status: LoanStatus.borrowed,
      submittedAt: DateTime(2026, 12, 20, 9, 12),
      reviewedAt: DateTime(2026, 12, 20, 10, 40),
      handedAt: DateTime(2026, 12, 21, 8, 5),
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

  late List<Plan> _plans = [
    Plan(
      id: 1,
      date: DateTime(2026, 12, 28),
      time: '08:30',
      category: PlanCategory.meeting,
      title: 'Rapat pagi tim agen',
      place: 'Ruang rapat lantai 2',
      isDone: true,
      result: 'Target minggu ini 5 polis.',
    ),
    Plan(
      id: 2,
      date: DateTime(2026, 12, 28),
      time: '10:00',
      category: PlanCategory.visit,
      title: 'Ketemu PT Contoh Makmur',
      place: 'Jalan Contoh 8, Jakarta',
      note: 'Jelaskan produk asuransi kesehatan.',
    ),
    Plan(
      id: 3,
      date: DateTime(2026, 12, 28),
      category: PlanCategory.task,
      title: 'Rapikan berkas klaim',
    ),
  ];

  late List<PerformanceReport> _reports = [
    PerformanceReport(
      id: 1,
      title: 'Polis baru',
      note: 'Tiga polis kesehatan dari Bogor.',
      status: LeaveStatus.approved,
      submittedAt: DateTime(2026, 12, 18, 16, 20),
      unit: 'polis',
      amount: 3,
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
    List<NewFile> files = const [],
  }) async {
    final ticket = Ticket(
      id: ++_lastId,
      category: category,
      subject: subject,
      status: TicketStatus.open,
      updatedAt: _clock(),
      messages: [_message(body, files)],
    );
    _tickets = [ticket, ..._tickets];
    return ticket;
  }

  @override
  Future<Ticket> replyTicket(
    int id,
    String body, {
    List<NewFile> files = const [],
  }) async {
    final old = await ticket(id);
    final updated = Ticket(
      id: id,
      category: old.category,
      subject: old.subject,
      status: TicketStatus.open,
      updatedAt: _clock(),
      messages: [...old.messages, _message(body, files)],
    );
    _tickets = [
      updated,
      for (final ticket in _tickets)
        if (ticket.id != id) ticket,
    ];
    return updated;
  }

  AnnouncementComment _message(String body, List<NewFile> files) =>
      AnnouncementComment(
        id: ++_lastId,
        name: 'Kamu',
        body: body,
        sentAt: _clock(),
        isMine: true,
        files: fakeAttachments(files),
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
  Future<FacilityOverview> facilities() async =>
      FacilityOverview(items: _items, loans: _loans);

  @override
  Future<FacilityOverview> requestLoan(LoanDraft draft) {
    final item = _items.firstWhere((item) => item.id == draft.itemId);
    _loans = [
      FacilityLoan(
        id: ++_lastId,
        name: item.name,
        icon: item.icon,
        quantity: draft.quantity,
        borrowOn: draft.borrowOn,
        returnOn: draft.returnOn,
        purpose: draft.purpose,
        status: LoanStatus.pending,
        submittedAt: _clock(),
      ),
      ..._loans,
    ];
    return facilities();
  }

  @override
  Future<FacilityOverview> cancelLoan(int id) {
    _loans = [
      for (final loan in _loans)
        loan.id == id
            ? FacilityLoan(
                id: id,
                name: loan.name,
                icon: loan.icon,
                quantity: loan.quantity,
                borrowOn: loan.borrowOn,
                returnOn: loan.returnOn,
                purpose: loan.purpose,
                status: LoanStatus.cancelled,
                submittedAt: loan.submittedAt,
              )
            : loan,
    ];
    return facilities();
  }

  @override
  Future<List<Payslip>> payslips() async => [
    for (final month in [12, 11])
      Payslip(
        start: DateTime(2026, month - 1, 21),
        end: DateTime(2026, month, 20),
        company: 'PT Contoh Sejahtera',
        name: 'Karyawan Contoh',
        number: '20202020',
        account: 'BCA 20105779',
        salary: 5000000,
        additions: const [
          (name: 'Tunjangan Transport', amount: 300000),
          (name: 'Claim Medical', amount: 200000),
        ],
        deductions: const [
          (name: 'Denda Keterlambatan', amount: 150000),
          (name: 'Potongan Pajak', amount: 70000),
        ],
        added: 500000,
        deducted: 220000,
        takeHome: 5280000,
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
  Future<List<Plan>> plans() async => _plans;

  @override
  Future<List<Plan>> savePlan(PlanDraft draft, {int? id}) async {
    final old = _plans.where((plan) => plan.id == id).firstOrNull;
    return _putPlan(
      Plan(
        id: id ?? ++_lastId,
        date: draft.date,
        time: draft.time,
        category: draft.category,
        title: draft.title,
        place: draft.place,
        note: draft.note,
        isDone: old?.isDone ?? false,
        result: old?.result,
        files: [...draft.kept, ...fakeAttachments(draft.files)],
      ),
    );
  }

  @override
  Future<List<Plan>> setPlanDone(
    int id, {
    required bool isDone,
    String? result,
  }) async {
    final old = _plans.firstWhere((plan) => plan.id == id);
    return _putPlan(
      Plan(
        id: id,
        date: old.date,
        time: old.time,
        category: old.category,
        title: old.title,
        place: old.place,
        note: old.note,
        isDone: isDone,
        result: result,
        files: old.files,
      ),
    );
  }

  List<Plan> _putPlan(Plan plan) => _plans = [
    for (final item in _plans)
      if (item.id != plan.id) item,
    plan,
  ]..sort(_byTime);

  /// Plan tanpa jam ada di belakang.
  static int _byTime(Plan a, Plan b) => switch (a.date.compareTo(b.date)) {
    0 => switch ((a.time ?? '~').compareTo(b.time ?? '~')) {
      0 => a.id.compareTo(b.id),
      final order => order,
    },
    final order => order,
  };

  @override
  Future<List<Plan>> deletePlan(int id) async => _plans = [
    for (final plan in _plans)
      if (plan.id != id) plan,
  ];

  @override
  Future<PerformanceOverview> sendReport(PerformanceReportDraft draft) {
    _reports = [
      PerformanceReport(
        id: ++_lastId,
        title: draft.target?.name ?? draft.title!,
        note: draft.note,
        status: LeaveStatus.pending,
        submittedAt: _clock(),
        unit: draft.target?.unit,
        amount: draft.amount,
        files: fakeAttachments(draft.files),
      ),
      ..._reports,
    ];
    return performance();
  }

  @override
  Future<PerformanceOverview> withdrawReport(int id) {
    _reports = [
      for (final report in _reports)
        if (report.id != id) report,
    ];
    return performance();
  }

  @override
  Future<PerformanceOverview> performance() async =>
      PerformanceOverview(months: _months, reports: _reports);

  static final _months = [
    PerformanceMonth(
      period: DateTime(2027),
      score: 0,
      targets: const [
        PerformanceTarget(
          id: 1,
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
          id: 2,
          name: 'Polis baru',
          unit: 'polis',
          target: 20,
          actual: 13,
        ),
        PerformanceTarget(
          id: 3,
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
          id: 4,
          name: 'Polis baru',
          unit: 'polis',
          target: 20,
          actual: 18,
        ),
      ],
    ),
  ];
}
