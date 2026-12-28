import '../features/announcement/domain/announcement_comment.dart';
import '../features/document/domain/employee_document.dart';
import '../features/leave/domain/leave_request.dart';
import '../features/medical/domain/medical_claim.dart';
import '../features/payslip/domain/payslip.dart';
import '../features/performance/domain/performance.dart';
import '../features/ticket/domain/ticket.dart';
import '../features/visit/domain/visit.dart';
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
  }) async => _ticket(
    await _api.request(
      'POST',
      'tickets',
      body: {'category': category.name, 'subject': subject, 'body': body},
    ) as Json,
  );

  @override
  Future<Ticket> replyTicket(int id, String body) async => _ticket(
    await _api.request('POST', 'tickets/$id/messages', body: {'body': body})
        as Json,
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
  Future<List<Payslip>> payslips() async => [
    for (final json in jsonList(
      await _api.request('GET', 'payslips'),
      'payslips',
    ))
      Payslip(
        period: _month(json['period']),
        size: json['size']! as int,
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
  Future<List<Visit>> visits() async =>
      _visits(await _api.request('GET', 'visits'));

  @override
  Future<List<Visit>> planVisit(VisitDraft draft) async => _visits(
    await _api.request(
      'POST',
      'visits',
      body: {
        'date': jsonDate(draft.date),
        'client': draft.client,
        'address': draft.address,
        'purpose': draft.purpose,
      },
    ),
  );

  @override
  Future<List<Visit>> reportVisit(
    int id, {
    required bool isDone,
    required String result,
  }) async => _visits(
    await _api.request(
      'POST',
      'visits/$id',
      body: {'status': isDone ? 'done' : 'cancelled', 'result': result},
    ),
  );

  List<Visit> _visits(Object? response) => [
    for (final json in jsonList(response, 'visits'))
      Visit(
        id: json['id']! as int,
        date: jsonTime(json['date']),
        client: json['client']! as String,
        address: json['address']! as String,
        purpose: json['purpose']! as String,
        status: VisitStatus.values.byName(json['status']! as String),
        result: json['result'] as String?,
      ),
  ];

  @override
  Future<List<PerformanceMonth>> performance() async => [
    for (final json in jsonList(
      await _api.request('GET', 'performance'),
      'months',
    ))
      PerformanceMonth(
        period: _month(json['period']),
        score: json['score']! as int,
        targets: [
          for (final target in jsonList(json, 'targets'))
            PerformanceTarget(
              name: target['name']! as String,
              unit: target['unit']! as String,
              target: target['target']! as int,
              actual: target['actual']! as int,
            ),
        ],
      ),
  ];

  static DateTime _month(Object? value) => jsonTime('$value-01');
}
