import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/formatters.dart';
import '../../domain/payslip.dart';

/// Slip gaji berbentuk struk.
class PaySlipPaper extends StatelessWidget {
  const PaySlipPaper(this.payslip, {super.key});

  final Payslip payslip;

  static const _bold = TextStyle(fontWeight: FontWeight.w700);

  @override
  Widget build(BuildContext context) => ClipPath(
    clipper: const _TornEdges(),
    child: ColoredBox(
      color: AppColors.surface,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 22, 20, 22),
        child: DefaultTextStyle.merge(
          style: const TextStyle(
            fontSize: 13,
            height: 1.6,
            fontWeight: FontWeight.w500,
            fontFeatures: [FontFeature.tabularFigures()],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(payslip.company, textAlign: TextAlign.center, style: _bold),
              const Text('SLIP GAJI', textAlign: TextAlign.center),
              Text(
                formatPayPeriod(payslip.start, payslip.end),
                textAlign: TextAlign.center,
              ),
              const _Rule(),
              _Line('Nama', payslip.name),
              _Line('NIK', payslip.number),
              _Line('Rekening', payslip.account),
              const _Rule(),
              _Line('Gaji saat ini', formatNumber(payslip.salary)),
              const _Rule(),
              const Text('PENAMBAH', style: _bold),
              for (final (:name, :amount) in payslip.additions)
                _Line(name, formatNumber(amount)),
              _Line('Total penambah', formatNumber(payslip.added)),
              const _Rule(),
              const Text('PENGURANG', style: _bold),
              for (final (:name, :amount) in payslip.deductions)
                _Line(name, formatNumber(amount)),
              _Line('Total pengurang', formatNumber(payslip.deducted)),
              const _Rule(),
              DefaultTextStyle.merge(
                style: const TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w700,
                ),
                child: _Line(
                  'TOTAL THP',
                  'Rp ${formatNumber(payslip.takeHome)}',
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

class _Line extends StatelessWidget {
  const _Line(this.label, this.value);

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) => MergeSemantics(
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 12,
      children: [
        Expanded(child: Text(label)),
        ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 170),
          child: Text(value, textAlign: TextAlign.right),
        ),
      ],
    ),
  );
}

/// Garis putus-putus antarbagian.
class _Rule extends StatelessWidget {
  const _Rule();

  @override
  Widget build(BuildContext context) =>
      const SizedBox(height: 19, child: CustomPaint(painter: _DashPainter()));
}

class _DashPainter extends CustomPainter {
  const _DashPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppColors.muted.withValues(alpha: 0.6)
      ..strokeWidth = 1.5;
    for (var x = 0.0; x < size.width; x += 7) {
      canvas.drawLine(
        Offset(x, size.height / 2),
        Offset((x + 4).clamp(0, size.width), size.height / 2),
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(_DashPainter oldDelegate) => false;
}

/// Tepi atas dan bawah bergerigi seperti kertas struk yang disobek.
class _TornEdges extends CustomClipper<Path> {
  const _TornEdges();

  static const _depth = 7.0;

  @override
  Path getClip(Size size) {
    // Jumlah giginya bulat, supaya kedua sisinya rapi.
    final count = (size.width / 14).round();
    final tooth = size.width / count;
    final path = Path()..moveTo(0, _depth);
    for (var index = 0; index < count; index++) {
      path
        ..lineTo((index + 0.5) * tooth, 0)
        ..lineTo((index + 1) * tooth, _depth);
    }
    path.lineTo(size.width, size.height - _depth);
    for (var index = count; index > 0; index--) {
      path
        ..lineTo((index - 0.5) * tooth, size.height)
        ..lineTo((index - 1) * tooth, size.height - _depth);
    }
    return path..close();
  }

  @override
  bool shouldReclip(_TornEdges oldClipper) => false;
}
