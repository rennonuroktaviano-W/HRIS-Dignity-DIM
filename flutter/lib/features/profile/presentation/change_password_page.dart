import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/message.dart';

class ChangePasswordPage extends StatefulWidget {
  const ChangePasswordPage({super.key});

  @override
  State<ChangePasswordPage> createState() => _ChangePasswordPageState();
}

class _ChangePasswordPageState extends State<ChangePasswordPage> {
  static const _minLength = 8;

  final _formKey = GlobalKey<FormState>();
  final _current = TextEditingController();
  final _next = TextEditingController();
  final _repeat = TextEditingController();

  bool _saving = false;
  String? _currentError;

  @override
  void dispose() {
    _current.dispose();
    _next.dispose();
    _repeat.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_saving || !_formKey.currentState!.validate()) return;
    FocusScope.of(context).unfocus();
    setState(() => _saving = true);
    try {
      await AppStateScope.read(context)
          .changePassword(current: _current.text, next: _next.text);
    } on ApiException catch (error) {
      if (!mounted) return;
      final isWrongPassword = error.code == 'wrong_password';
      setState(() {
        _saving = false;
        _currentError = isWrongPassword ? error.message : null;
      });
      if (!isWrongPassword) showApiError(context, error);
      return;
    }
    if (!mounted) return;
    showMessage(context, 'Password sudah diubah.');
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) => Form(
    key: _formKey,
    autovalidateMode: AutovalidateMode.onUserInteractionIfError,
    child: AppPage(
      title: 'Ubah password',
      showBack: true,
      spacing: 12,
      bottom: AppButton(
        label: 'Simpan password',
        isBusy: _saving,
        onPressed: _submit,
      ),
      children: [
        PasswordField(
          label: 'Password sekarang',
          controller: _current,
          errorText: _currentError,
          onChanged: (_) => setState(() => _currentError = null),
          validator: (value) => value!.isEmpty ? 'Isi password sekarang' : null,
        ),
        PasswordField(
          label: 'Password baru',
          controller: _next,
          onChanged: (_) => setState(() {}),
          autofillHint: AutofillHints.newPassword,
          validator: (value) {
            if (value!.length < _minLength) {
              return 'Pakai minimal $_minLength karakter';
            }
            return value == _current.text
                ? 'Password baru harus berbeda'
                : null;
          },
        ),
        if (_next.text.isNotEmpty) _Strength(_next.text),
        PasswordField(
          label: 'Ulangi password baru',
          controller: _repeat,
          autofillHint: AutofillHints.newPassword,
          onSubmitted: _submit,
          validator: (value) =>
              value != _next.text ? 'Password baru tidak sama' : null,
        ),
        Text(
          'Pakai minimal $_minLength karakter. Jangan pakai password yang '
          'sama dengan akun lain.',
          style: AppText.caption.copyWith(fontSize: 14),
        ),
      ],
    ),
  );
}

/// Perkiraan kekuatan password dari panjang dan ragam hurufnya.
class _Strength extends StatelessWidget {
  const _Strength(this.password);

  static const _steps = 4;

  final String password;

  int get _score {
    if (password.length < _ChangePasswordPageState._minLength) return 1;
    final kinds = [
      RegExp('[a-z]'),
      RegExp('[A-Z]'),
      RegExp(r'\d'),
      RegExp('[^a-zA-Z0-9]'),
    ].where(password.contains).length;
    final bonus = password.length >= 12 ? 1 : 0;
    return (kinds + bonus).clamp(2, _steps);
  }

  @override
  Widget build(BuildContext context) {
    final score = _score;
    final (label, color) = switch (score) {
      1 => ('Terlalu pendek', AppColors.danger),
      2 => ('Cukup', AppColors.warning),
      3 => ('Kuat', AppColors.success),
      _ => ('Sangat kuat', AppColors.success),
    };
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 6,
      children: [
        Row(
          spacing: 6,
          children: [
            for (var i = 0; i < _steps; i++)
              Expanded(
                child: Container(
                  height: 8,
                  decoration: ShapeDecoration(
                    color: i < score ? color : AppColors.line,
                    shape: const StadiumBorder(),
                  ),
                ),
              ),
          ],
        ),
        Text(label, style: AppText.item.copyWith(fontSize: 14, color: color)),
      ],
    );
  }
}
