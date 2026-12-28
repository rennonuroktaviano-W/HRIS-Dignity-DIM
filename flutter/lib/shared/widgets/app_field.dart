import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/theme/app_colors.dart';

const _inputStyle = TextStyle(
  fontSize: 16,
  fontWeight: FontWeight.w600,
  letterSpacing: 0,
);
const _labelStyle = TextStyle(
  fontSize: 16,
  fontWeight: FontWeight.w500,
  color: AppColors.muted,
  letterSpacing: 0,
);

InputDecoration appInputDecoration({
  required String label,
  String? hint,
  Widget? suffix,
  IconData? icon,
}) {
  OutlineInputBorder border(Color color, {double width = 2}) =>
      OutlineInputBorder(
        borderRadius: BorderRadius.circular(20),
        borderSide: BorderSide(color: color, width: width),
      );
  return InputDecoration(
    // Label di dalam kotak, bukan memotong garis tepi.
    label: Text(label),
    labelStyle: _labelStyle,
    floatingLabelStyle: _labelStyle,
    floatingLabelBehavior: FloatingLabelBehavior.always,
    hintText: hint,
    hintStyle: const TextStyle(
      color: AppColors.muted,
      fontWeight: FontWeight.w400,
    ),
    suffixIcon: suffix,
    prefixIcon: icon == null
        ? null
        : Icon(icon, size: 23, color: AppColors.primary),
    filled: true,
    fillColor: AppColors.surface,
    contentPadding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
    border: _FilledOutlineBorder.from(border(Colors.transparent)),
    enabledBorder: _FilledOutlineBorder.from(border(Colors.transparent)),
    focusedBorder: _FilledOutlineBorder.from(border(AppColors.primary)),
    errorBorder: _FilledOutlineBorder.from(border(AppColors.danger)),
    focusedErrorBorder: _FilledOutlineBorder.from(border(AppColors.danger)),
  );
}

/// Garis tepi penuh dengan label tetap berada di dalam kotak.
class _FilledOutlineBorder extends OutlineInputBorder {
  _FilledOutlineBorder.from(OutlineInputBorder border)
    : super(borderRadius: border.borderRadius, borderSide: border.borderSide);

  const _FilledOutlineBorder({super.borderRadius, super.borderSide});

  @override
  bool get isOutline => false;

  @override
  void paint(
    Canvas canvas,
    Rect rect, {
    double? gapStart,
    double gapExtent = 0,
    double gapPercentage = 0,
    TextDirection? textDirection,
  }) => super.paint(canvas, rect, textDirection: textDirection);

  @override
  _FilledOutlineBorder copyWith({
    BorderSide? borderSide,
    BorderRadius? borderRadius,
    double? gapPadding,
  }) => _FilledOutlineBorder(
    borderSide: borderSide ?? this.borderSide,
    borderRadius: borderRadius ?? this.borderRadius,
  );
}

class AppField extends StatelessWidget {
  const AppField({
    required this.label,
    required this.controller,
    this.validator,
    this.hint,
    this.onChanged,
    this.onSubmitted,
    this.maxLines = 1,
    this.autofillHint,
    this.capitalization = TextCapitalization.none,
    this.autocorrect = false,
    this.keyboardType,
    this.inputFormatters,
    this.icon,
    super.key,
  });

  final String label;
  final IconData? icon;
  final TextEditingController controller;
  final FormFieldValidator<String>? validator;
  final String? hint;
  final ValueChanged<String>? onChanged;
  final VoidCallback? onSubmitted;
  final int maxLines;
  final String? autofillHint;
  final TextCapitalization capitalization;
  final bool autocorrect;
  final TextInputType? keyboardType;
  final List<TextInputFormatter>? inputFormatters;

  @override
  Widget build(BuildContext context) => TextFormField(
    controller: controller,
    validator: validator,
    onChanged: onChanged,
    maxLines: maxLines,
    autocorrect: autocorrect,
    keyboardType: keyboardType,
    inputFormatters: inputFormatters,
    textCapitalization: capitalization,
    autofillHints: autofillHint == null ? null : [autofillHint!],
    textInputAction: maxLines > 1
        ? TextInputAction.newline
        : TextInputAction.next,
    onFieldSubmitted: onSubmitted == null ? null : (_) => onSubmitted!(),
    style: _inputStyle,
    decoration: appInputDecoration(label: label, hint: hint, icon: icon),
  );
}

class PasswordField extends StatefulWidget {
  const PasswordField({
    required this.label,
    required this.controller,
    this.validator,
    this.errorText,
    this.onChanged,
    this.onSubmitted,
    this.autofillHint = AutofillHints.password,
    this.icon = Icons.lock_outline_rounded,
    super.key,
  });

  final String label;
  final IconData? icon;
  final TextEditingController controller;
  final FormFieldValidator<String>? validator;
  final String? errorText;
  final ValueChanged<String>? onChanged;
  final VoidCallback? onSubmitted;
  final String autofillHint;

  @override
  State<PasswordField> createState() => _PasswordFieldState();
}

class _PasswordFieldState extends State<PasswordField> {
  bool _visible = false;

  @override
  Widget build(BuildContext context) => TextFormField(
    controller: widget.controller,
    validator: widget.validator,
    forceErrorText: widget.errorText,
    onChanged: widget.onChanged,
    obscureText: !_visible,
    autofillHints: [widget.autofillHint],
    textInputAction: widget.onSubmitted == null
        ? TextInputAction.next
        : TextInputAction.done,
    onFieldSubmitted: widget.onSubmitted == null
        ? null
        : (_) => widget.onSubmitted!(),
    style: _inputStyle,
    decoration: appInputDecoration(
      label: widget.label,
      icon: widget.icon,
      suffix: IconButton(
        tooltip: _visible ? 'Sembunyikan password' : 'Tampilkan password',
        onPressed: () => setState(() => _visible = !_visible),
        icon: AnimatedSwitcher(
          duration: const Duration(milliseconds: 220),
          transitionBuilder: (child, animation) =>
              ScaleTransition(scale: animation, child: child),
          child: Icon(
            _visible
                ? Icons.visibility_off_outlined
                : Icons.visibility_outlined,
            key: ValueKey(_visible),
          ),
        ),
      ),
    ),
  );
}
