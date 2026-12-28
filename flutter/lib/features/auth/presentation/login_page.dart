import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/config/app_config.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_logo.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/employee_card.dart';
import '../../../shared/widgets/entrance.dart';
import 'login_success_page.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({this.notice, super.key});

  /// Pesan awal, misalnya saat sesi berakhir.
  final String? notice;

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _formKey = GlobalKey<FormState>();
  final _buttonKey = GlobalKey();
  final _code = TextEditingController();
  final _name = TextEditingController();
  final _password = TextEditingController();

  bool _entering = false;
  late String? _error = widget.notice;

  @override
  void dispose() {
    _code.dispose();
    _name.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_entering || !_formKey.currentState!.validate()) return;
    FocusScope.of(context).unfocus();
    setState(() {
      _entering = true;
      _error = null;
    });

    try {
      await AppStateScope.read(context).signIn(
        companyCode: _code.text,
        name: _name.text,
        password: _password.text,
      );
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _entering = false;
        _error = error.message;
      });
      return;
    }
    if (!mounted) return;
    TextInput.finishAutofillContext();
    // Beri waktu kartu berputar sebelum halaman berganti.
    if (!MediaQuery.disableAnimationsOf(context)) {
      await Future<void>.delayed(const Duration(milliseconds: 620));
      if (!mounted) return;
    }
    await Navigator.of(context).pushReplacement(
      AppRoutes.reveal<void>(
        _buttonKey.currentContext!,
        const LoginSuccessPage(),
      ),
    );
  }

  void _refresh(String _) => setState(() => _error = null);

  FormFieldValidator<String> _required(String message) =>
      (value) => value == null || value.trim().isEmpty ? message : null;

  @override
  Widget build(BuildContext context) {
    final name = _name.text.trim();
    final code = _code.text.trim().toUpperCase();
    return SheetPage(
      patternSeed: 11,
      isPatternQuiet: true,
      header: Padding(
        padding: EdgeInsets.fromLTRB(
          22,
          MediaQuery.paddingOf(context).top + 44,
          22,
          44,
        ),
        child: Entrance(
          child: ExcludeSemantics(
            child: EmployeeCard(
              name: name.isEmpty ? 'Nama kamu' : name,
              caption: code.isEmpty ? 'KODE' : code,
              heading: 'Kartu karyawan',
              isBright: true,
              fanned: !_entering,
              turns: _entering ? 1 : 0,
            ),
          ),
        ),
      ),
      sheet: Form(
        key: _formKey,
        autovalidateMode: AutovalidateMode.onUserInteractionIfError,
        child: AutofillGroup(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Entrance(
                index: 1,
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: 12,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Halo, selamat datang',
                            style: AppText.title.copyWith(fontSize: 27),
                          ),
                          Text(
                            'Masuk pakai data dari HR kamu.',
                            style: AppText.caption.copyWith(fontSize: 15),
                          ),
                        ],
                      ),
                    ),
                    const AppLogo(width: 84),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              Entrance(
                index: 2,
                child: AppField(
                  label: 'Kode perusahaan',
                  hint: 'Kode dari HR',
                  icon: Icons.apartment_rounded,
                  controller: _code,
                  onChanged: _refresh,
                  capitalization: TextCapitalization.characters,
                  validator: _required('Isi kode perusahaan'),
                ),
              ),
              const SizedBox(height: 12),
              Entrance(
                index: 3,
                child: AppField(
                  label: 'Nama',
                  hint: 'Nama lengkap',
                  icon: Icons.person_outline_rounded,
                  controller: _name,
                  onChanged: _refresh,
                  autofillHint: AutofillHints.username,
                  capitalization: TextCapitalization.words,
                  validator: _required('Isi nama'),
                ),
              ),
              const SizedBox(height: 12),
              Entrance(
                index: 4,
                child: PasswordField(
                  label: 'Password',
                  controller: _password,
                  errorText: _error,
                  onChanged: _refresh,
                  onSubmitted: _submit,
                  validator: _required('Isi password'),
                ),
              ),
              const SizedBox(height: 20),
              Entrance(
                index: 5,
                child: AppButton(
                  key: _buttonKey,
                  label: 'Masuk',
                  isBusy: _entering,
                  onPressed: _submit,
                ),
              ),
              const SizedBox(height: 18),
              Entrance(
                index: 6,
                child: Text(
                  AppConfig.isDemo
                      ? 'Mode contoh: isi data apa saja untuk masuk'
                      : 'Lupa password? Hubungi HR',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 14, color: AppColors.muted),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
