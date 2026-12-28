import 'package:flutter/material.dart';

import '../core/config/app_config.dart';
import '../core/theme/app_colors.dart';
import '../features/auth/presentation/login_page.dart';
import '../features/home/presentation/home_shell.dart';
import '../services/api_client.dart';
import '../shared/widgets/app_button.dart';
import 'app_state.dart';

/// Melanjutkan login sebelumnya, atau membuka halaman login.
class StartPage extends StatefulWidget {
  const StartPage({super.key});

  @override
  State<StartPage> createState() => _StartPageState();
}

class _StartPageState extends State<StartPage> {
  bool? _signedIn;
  String? _error;

  @override
  void initState() {
    super.initState();
    _restore();
  }

  Future<void> _restore() async {
    bool? signedIn;
    String? error;
    try {
      signedIn = await AppStateScope.read(context).restoreSession();
    } on ApiException catch (exception) {
      error = exception.message;
    }
    if (!mounted) return;
    setState(() {
      _signedIn = signedIn;
      _error = error;
    });
  }

  void _retry() {
    setState(() => _error = null);
    _restore();
  }

  @override
  Widget build(BuildContext context) => switch (_signedIn) {
    true => const HomeShell(),
    false => const LoginPage(),
    null => Scaffold(
      backgroundColor: AppColors.pale,
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Image.asset(
                'assets/images/logo.png',
                height: 72,
                semanticLabel: AppConfig.appName,
              ),
              const SizedBox(height: 32),
              if (_error case final error?) ...[
                Text(
                  error,
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 16, height: 1.5),
                ),
                const SizedBox(height: 20),
                AppButton(label: 'Coba lagi', onPressed: _retry),
              ] else
                const Center(child: CircularProgressIndicator()),
            ],
          ),
        ),
      ),
    ),
  };
}
