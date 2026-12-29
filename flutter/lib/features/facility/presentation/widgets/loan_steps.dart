import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../shared/widgets/app_card.dart';
import '../../domain/facility.dart';

enum _Progress { done, current, next }

typedef _Step = ({String title, String note, _Progress progress});

/// Tahap pinjaman yang tersambung garis.
class LoanSteps extends StatelessWidget {
  const LoanSteps({required this.loan, super.key});

  final FacilityLoan loan;

  List<_Step> get _steps {
    String at(DateTime? time) =>
        time == null ? '' : '${formatShortDate(time)}, ${formatTime(time)}';
    final status = loan.status;
    _Step step(String title, String note, _Progress progress) =>
        (title: title, note: note, progress: progress);

    final sent = step('Diajukan', at(loan.submittedAt), _Progress.done);
    if (status == LoanStatus.cancelled) {
      return [sent, step('Dibatalkan', 'Oleh kamu sendiri', _Progress.current)];
    }
    if (status == LoanStatus.rejected) {
      return [sent, step('Ditolak HR', at(loan.reviewedAt), _Progress.current)];
    }
    // Tahap yang sudah lewat, yang sedang berjalan, dan yang belum.
    _Progress reached(LoanStatus from) => status.index > from.index
        ? _Progress.done
        : status == from
        ? _Progress.current
        : _Progress.next;
    return [
      sent,
      status == LoanStatus.pending
          ? step('Menunggu keputusan HR', '', _Progress.current)
          : step('Disetujui HR', at(loan.reviewedAt), _Progress.done),
      status == LoanStatus.approved
          ? step(
              'Ambil barang',
              'HR mencatat saat menyerahkan',
              _Progress.current,
            )
          : step('Barang diterima', at(loan.handedAt), switch (status) {
              LoanStatus.pending => _Progress.next,
              _ => _Progress.done,
            }),
      step(
        'Sedang dipinjam',
        'Sampai ${formatShortDate(loan.returnOn)}',
        reached(LoanStatus.borrowed),
      ),
      status == LoanStatus.returned
          ? step('Dikembalikan', at(loan.returnedAt), _Progress.done)
          : step(
              'Dikembalikan',
              'HR mencatat saat barang kembali',
              _Progress.next,
            ),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final steps = _steps;
    return AppCard(
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          for (final (index, step) in steps.indexed)
            _StepRow(
              step: step,
              next: index + 1 < steps.length ? steps[index + 1] : null,
            ),
        ],
      ),
    );
  }
}

class _StepRow extends StatelessWidget {
  const _StepRow({required this.step, required this.next});

  final _Step step;
  final _Step? next;

  @override
  Widget build(BuildContext context) {
    final color = switch (step.progress) {
      _Progress.done => AppColors.deep,
      _Progress.current => AppColors.primary,
      _Progress.next => AppColors.line,
    };
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 14,
        children: [
          Column(
            children: [
              Container(
                width: 30,
                height: 30,
                decoration: BoxDecoration(color: color, shape: BoxShape.circle),
                child: switch (step.progress) {
                  _Progress.done => Icon(
                    Icons.check_rounded,
                    size: 18,
                    color: AppColors.highlight,
                    semanticLabel: 'Selesai',
                  ),
                  _Progress.current => const Icon(
                    Icons.circle,
                    size: 11,
                    color: Colors.white,
                    semanticLabel: 'Sekarang',
                  ),
                  _Progress.next => const Icon(
                    Icons.circle,
                    size: 9,
                    color: AppColors.muted,
                    semanticLabel: 'Belum',
                  ),
                },
              ),
              if (next case final next?)
                Expanded(
                  child: Container(
                    width: 3,
                    color: next.progress == _Progress.next
                        ? AppColors.line
                        : AppColors.deep,
                  ),
                ),
            ],
          ),
          Expanded(
            child: Padding(
              padding: EdgeInsets.only(top: 3, bottom: next == null ? 0 : 18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    step.title,
                    style: step.progress == _Progress.next
                        ? AppText.item.copyWith(color: AppColors.muted)
                        : AppText.item,
                  ),
                  if (step.note.isNotEmpty)
                    Text(step.note, style: AppText.caption),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
