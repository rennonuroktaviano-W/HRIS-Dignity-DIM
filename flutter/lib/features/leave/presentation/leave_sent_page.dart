import 'package:flutter/material.dart';

import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/sent_page.dart';
import '../domain/leave_request.dart';

class LeaveSentPage extends StatelessWidget {
  const LeaveSentPage({required this.request, super.key});

  final LeaveRequest request;

  @override
  Widget build(BuildContext context) => SentPage(
    title: 'Pengajuan terkirim',
    heading: '${request.type.label}, ${request.days} hari',
    description: formatRange(request.start, request.end),
    sent: (
      title: 'Pengajuan dikirim',
      subtitle: formatDate(request.submittedAt),
    ),
    waiting: (
      title: 'Menunggu persetujuan',
      subtitle:
          '${request.approver ?? request.sendTo.label} '
          'akan memeriksa pengajuanmu',
    ),
    buttonLabel: 'Kembali ke halaman cuti',
  );
}
