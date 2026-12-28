import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';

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

  @override
  void dispose() {
    _current.dispose();
    _next.dispose();
    _repeat.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;
    FocusScope.of(context).unfocus();
    // Sambungkan ke API setelah server tersedia.
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Password belum diubah karena server belum terhubung.'),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Form(
    key: _formKey,
    autovalidateMode: AutovalidateMode.onUserInteractionIfError,
    child: AppPage(
      title: 'Ubah password',
      showBack: true,
      spacing: 12,
      bottom: AppButton(label: 'Simpan password', onPressed: _submit),
      children: [
        PasswordField(
          label: 'Password sekarang',
          controller: _current,
          fill: Colors.white,
          validator: (value) => value!.isEmpty ? 'Isi password sekarang' : null,
        ),
        PasswordField(
          label: 'Password baru',
          controller: _next,
          fill: Colors.white,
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
        PasswordField(
          label: 'Ulangi password baru',
          controller: _repeat,
          fill: Colors.white,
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
