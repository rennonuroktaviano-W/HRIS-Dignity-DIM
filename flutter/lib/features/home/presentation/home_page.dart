import 'package:flutter/material.dart';

import '../../../core/config/app_config.dart';
import '../../../shared/widgets/app_page.dart';

class HomePage extends StatelessWidget {
  const HomePage({required this.onToggleTheme, super.key});

  final VoidCallback onToggleTheme;

  @override
  Widget build(BuildContext context) {
    return AppPage(
      title: AppConfig.appName,
      actions: [
        IconButton(
          tooltip: 'Ganti tema',
          onPressed: onToggleTheme,
          icon: const Icon(Icons.brightness_6_outlined),
        ),
      ],
      child: Text(
        'Sistem informasi sumber daya manusia Dignity DIM.',
        style: Theme.of(context).textTheme.titleLarge,
      ),
    );
  }
}
