import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/message.dart';
import '../../../shared/widgets/open_link.dart';
import '../domain/regulation.dart';

class RegulationPage extends StatefulWidget {
  const RegulationPage({super.key});

  @override
  State<RegulationPage> createState() => _RegulationPageState();
}

class _RegulationPageState extends State<RegulationPage> {
  /// Kosong selama belum termuat.
  List<Regulation>? _regulations;
  bool _failed = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _load());
  }

  Future<void> _load() async {
    if (!mounted) return;
    if (_failed) setState(() => _failed = false);
    try {
      final regulations = await AppStateScope.read(context).regulations();
      if (mounted) setState(() => _regulations = regulations);
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() => _failed = true);
      showApiError(context, error);
    }
  }

  @override
  Widget build(BuildContext context) => AppPage(
    title: 'Peraturan perusahaan',
    subtitle: 'Ketuk dokumen untuk membacanya',
    showBack: true,
    onRefresh: _load,
    spacing: 12,
    children: switch (_regulations) {
      final regulations? when regulations.isNotEmpty => [
        for (final regulation in regulations)
          AppTile(
            icon: Icons.description_outlined,
            title: regulation.title,
            subtitle:
                'PDF ${regulation.sizeLabel}, '
                '${formatShortDate(regulation.addedAt)}',
            trailing: const Icon(Icons.open_in_new_rounded),
            onTap: () => openLink(context, regulation.file),
          ),
      ],
      _? => const [
        AppTile(
          title: 'Belum ada dokumen',
          subtitle: 'Peraturan dari HR akan muncul di sini.',
        ),
      ],
      null when _failed => [AppButton(label: 'Coba lagi', onPressed: _load)],
      null => const [
        Padding(
          padding: EdgeInsets.all(40),
          child: Center(
            child: CircularProgressIndicator(semanticsLabel: 'Memuat dokumen'),
          ),
        ),
      ],
    },
  );
}
