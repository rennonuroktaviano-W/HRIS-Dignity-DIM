import '../features/announcement/domain/announcement_comment.dart';
import '../features/document/domain/employee_document.dart';
import '../features/facility/domain/facility.dart';
import '../features/leave/domain/leave_request.dart';
import '../features/medical/domain/medical_claim.dart';
import '../features/payslip/domain/payslip.dart';
import '../features/performance/domain/performance.dart';
import '../features/plan/domain/plan.dart';
import '../features/ticket/domain/ticket.dart';
import '../shared/models/attachment.dart';
import 'api_client.dart';
import 'employee_services.dart';
import 'json.dart';

class ApiServices implements EmployeeServices {
  const ApiServices(this._api);

  final ApiClient _api;

  @override
  Future<List<Ticket>> tickets() async => [
    for (final json in jsonList(
      await _api.request('GET', 'tickets'),
      'tickets',
    ))
      _ticket(json),
  ];

  @override
  Future<Ticket> ticket(int id) async =>
      _ticket(await _api.request('GET', 'tickets/$id') as Json);

  @override
  Future<Ticket> createTicket({
    required TicketCategory category,
    required String subject,
    required String body,
    List<NewFile> files = const [],
  }) async => _ticket(
    await _api.upload(
      'tickets',
      fields: {'category': category.name, 'subject': subject, 'body': body},
      attachments: files,
    ) as Json,
  );

  @override
  Future<Ticket> replyTicket(
    int id,
    String body, {
    List<NewFile> files = const [],
  }) async => _ticket(
    await _api.upload(
      'tickets/$id/messages',
      fields: {'body': body},
      attachments: files,
    ) as Json,
  );

  Ticket _ticket(Json json) => Ticket(
    id: json['id']! as int,
    category: TicketCategory.values.byName(json['category']! as String),
    subject: json['subject']! as String,
    status: TicketStatus.values.byName(json['status']! as String),
    updatedAt: jsonTime(json['updatedAt']),
    messages: [
      if (json['messages'] != null)
        for (final message in jsonList(json, 'messages'))
          AnnouncementComment(
            id: message['id']! as int,
            name: message['name']! as String,
            isHr: message['isHr']! as bool,
            isMine: message['isMine']! as bool,
            body: message['body']! as String,
            sentAt: jsonTime(message['sentAt']),
            files: jsonAttachments(message, _api),
          ),
    ],
  );

  @override
  Future<List<MedicalClaim>> claims() async =>
      _claims(await _api.request('GET', 'medical'));

  @override
  Future<List<MedicalClaim>> submitClaim(MedicalDraft draft) async => _claims(
    await _api.upload(
      'medical',
      fields: {
        'type': draft.type.name,
        'treatedOn': jsonDate(draft.treatedOn),
        'amount': '${draft.amount}',
        'description': draft.description,
      },
      files: {'receipt': draft.receipt},
    ),
  );

  @override
  Future<List<MedicalClaim>> cancelClaim(int id) async =>
      _claims(await _api.request('DELETE', 'medical/$id'));

  List<MedicalClaim> _claims(Object? response) => [
    for (final json in jsonList(response, 'claims'))
      MedicalClaim(
        id: json['id']! as int,
        type: MedicalType.values.byName(json['type']! as String),
        treatedOn: jsonTime(json['treatedOn']),
        amount: json['amount']! as int,
        description: json['description']! as String,
        status: LeaveStatus.values.byName(json['status']! as String),
        approvedAmount: json['approvedAmount'] as int?,
        reviewNote: json['reviewNote'] as String?,
      ),
  ];

  @override
  Future<FacilityOverview> facilities() async =>
      _facilities(await _api.request('GET', 'facilities'));

  @override
  Future<FacilityOverview> requestLoan(LoanDraft draft) async => _facilities(
    await _api.request(
      'POST',
      'facilities/loans',
      body: {
        'itemId': draft.itemId,
        'quantity': draft.quantity,
        'borrowOn': jsonDate(draft.borrowOn),
        'returnOn': jsonDate(draft.returnOn),
        'purpose': draft.purpose,
      },
    ),
  );

  @override
  Future<FacilityOverview> cancelLoan(int id) async =>
      _facilities(await _api.request('DELETE', 'facilities/loans/$id'));

  FacilityOverview _facilities(Object? response) => FacilityOverview(
    items: [
      for (final json in jsonList(response, 'items'))
        FacilityItem(
          id: json['id']! as int,
          name: json['name']! as String,
          category: json['category']! as String,
          icon: json['icon']! as String,
          stock: json['stock']! as int,
          available: json['available']! as int,
        ),
    ],
    loans: [
      for (final json in jsonList(response, 'loans'))
        FacilityLoan(
          id: json['id']! as int,
          name: json['name']! as String,
          icon: json['icon']! as String,
          quantity: json['quantity']! as int,
          borrowOn: jsonTime(json['borrowOn']),
          returnOn: jsonTime(json['returnOn']),
          purpose: json['purpose']! as String,
          status: LoanStatus.values.byName(json['status']! as String),
          isLate: json['isLate']! as bool,
          reviewNote: json['reviewNote'] as String?,
          submittedAt: jsonTime(json['submittedAt']),
          reviewedAt: jsonOptionalTime(json['reviewedAt']),
          handedAt: jsonOptionalTime(json['handedAt']),
          returnedAt: jsonOptionalTime(json['returnedAt']),
        ),
    ],
  );

  @override
  Future<List<Payslip>> payslips() async => [
    for (final json in jsonList(
      await _api.request('GET', 'payslips'),
      'payslips',
    ))
      Payslip(
        start: jsonTime(json['start']),
        end: jsonTime(json['end']),
        company: json['company']! as String,
        name: json['name']! as String,
        number: json['number']! as String,
        account: '${json['bank']} ${json['account']}',
        salary: json['salary']! as int,
        additions: _payComponents(json, 'additions'),
        deductions: _payComponents(json, 'deductions'),
        added: json['added']! as int,
        deducted: json['deducted']! as int,
        takeHome: json['takeHome']! as int,
        file: _api.resolve(json['file']! as String),
      ),
  ];

  @override
  Future<List<EmployeeDocument>> documents() async =>
      _documents(await _api.request('GET', 'documents'));

  @override
  Future<List<EmployeeDocument>> saveDocument(DocumentDraft draft) async =>
      _documents(
        await _api.upload(
          'documents',
          fields: {'type': draft.type.name, 'title': ?draft.title},
          files: {'file': draft.bytes},
        ),
      );

  @override
  Future<List<EmployeeDocument>> deleteDocument(int id) async =>
      _documents(await _api.request('DELETE', 'documents/$id'));

  List<EmployeeDocument> _documents(Object? response) => [
    for (final json in jsonList(response, 'documents'))
      EmployeeDocument(
        id: json['id']! as int,
        type: DocumentType.values.byName(json['type']! as String),
        title: json['title'] as String?,
        size: json['size']! as int,
        isPdf: json['isPdf']! as bool,
        addedAt: jsonTime(json['addedAt']),
        file: _api.resolve(json['file']! as String),
      ),
  ];

  @override
  Future<List<Plan>> plans() async =>
      _plans(await _api.request('GET', 'plans'));

  @override
  Future<List<Plan>> savePlan(PlanDraft draft, {int? id}) async => _plans(
    await _api.upload(
      id == null ? 'plans' : 'plans/$id',
      fields: {
        'date': jsonDate(draft.date),
        'time': ?draft.time,
        'category': draft.category.name,
        'title': draft.title,
        'place': ?draft.place,
        'note': ?draft.note,
      },
      attachments: draft.files,
      kept: draft.kept,
    ),
  );

  @override
  Future<List<Plan>> setPlanDone(
    int id, {
    required bool isDone,
    String? result,
  }) async => _plans(
    await _api.request(
      'POST',
      'plans/$id/status',
      body: {'status': isDone ? 'done' : 'planned', 'result': result},
    ),
  );

  @override
  Future<List<Plan>> deletePlan(int id) async =>
      _plans(await _api.request('DELETE', 'plans/$id'));

  List<Plan> _plans(Object? response) => [
    for (final json in jsonList(response, 'plans'))
      Plan(
        id: json['id']! as int,
        date: jsonTime(json['date']),
        time: json['time'] as String?,
        category: PlanCategory.values.byName(json['category']! as String),
        title: json['title']! as String,
        place: json['place'] as String?,
        note: json['note'] as String?,
        isDone: json['status'] == 'done',
        result: json['result'] as String?,
        files: jsonAttachments(json, _api),
      ),
  ];

  @override
  Future<PerformanceOverview> performance() async =>
      _performance(await _api.request('GET', 'performance'));

  @override
  Future<PerformanceOverview> sendReport(PerformanceReportDraft draft) async =>
      _performance(
        await _api.upload(
          'performance/reports',
          fields: {
            if (draft.target case final target?) 'targetId': '${target.id}',
            if (draft.amount case final amount?) 'amount': '$amount',
            'title': ?draft.title,
            'note': draft.note,
          },
          attachments: draft.files,
        ),
      );

  @override
  Future<PerformanceOverview> withdrawReport(int id) async =>
      _performance(await _api.request('DELETE', 'performance/reports/$id'));

  PerformanceOverview _performance(Object? response) => PerformanceOverview(
    months: [
      for (final json in jsonList(response, 'months'))
        PerformanceMonth(
          period: _month(json['period']),
          score: json['score']! as int,
          targets: [
            for (final target in jsonList(json, 'targets'))
              PerformanceTarget(
                id: target['id']! as int,
                name: target['name']! as String,
                unit: target['unit']! as String,
                target: target['target']! as int,
                actual: target['actual']! as int,
              ),
          ],
        ),
    ],
    reports: [
      for (final json in jsonList(response, 'reports'))
        PerformanceReport(
          id: json['id']! as int,
          title: json['title']! as String,
          note: json['note']! as String,
          status: LeaveStatus.values.byName(json['status']! as String),
          submittedAt: jsonTime(json['submittedAt']),
          unit: json['unit'] as String?,
          amount: json['amount'] as int?,
          reviewNote: json['reviewNote'] as String?,
          files: jsonAttachments(json, _api),
        ),
    ],
  );

  static List<PayComponent> _payComponents(
    Map<String, Object?> json,
    String key,
  ) => [
    for (final item in jsonList(json, key))
      (name: item['name']! as String, amount: item['amount']! as int),
  ];

  static DateTime _month(Object? value) => jsonTime('$value-01');
}
