import 'package:flutter/material.dart';

import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/sent_page.dart';
import '../domain/attendance_proof.dart';

class OutsideSentPage extends StatelessWidget {
  const OutsideSentPage({
    required this.proof,
    required this.isCheckOut,
    super.key,
  });

  final AttendanceProof proof;
  final bool isCheckOut;

  @override
  Widget build(BuildContext context) {
    final outside = proof.outside!;
    final label = isCheckOut ? 'pulang' : 'masuk';
    return SentPage(
      title: 'Absen $label terkirim',
      heading: outside.type.label,
      description: outside.summary,
      sent: (
        title: 'Jam $label tercatat',
        subtitle:
            '${formatDayDate(proof.takenAt)}, ${formatTime(proof.takenAt)}',
      ),
      waiting: (
        title: 'Menunggu pemeriksaan',
        subtitle: 'HR akan memeriksa lokasi dan selfie',
      ),
      buttonLabel: 'Kembali ke halaman absen',
    );
  }
}
