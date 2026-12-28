import 'package:flutter/material.dart';

import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/open_link.dart';
import '../domain/regulation.dart';

class RegulationPage extends StatelessWidget {
  const RegulationPage({super.key});

  @override
  Widget build(BuildContext context) => LoadedPage<List<Regulation>>(
    title: 'Peraturan perusahaan',
    subtitle: 'Ketuk dokumen untuk membacanya',
    load: (state) => state.regulations(),
    builder: (regulations, _) => [
      if (regulations.isEmpty)
        const AppTile(
          title: 'Belum ada dokumen',
          subtitle: 'Peraturan dari HR akan muncul di sini.',
        ),
      for (final regulation in regulations)
        AppTile(
          icon: Icons.description_outlined,
          title: regulation.title,
          subtitle:
              'PDF ${formatFileSize(regulation.size)}, '
              '${formatShortDate(regulation.addedAt)}',
          trailing: const Icon(Icons.open_in_new_rounded),
          onTap: () => openLink(context, regulation.file),
        ),
    ],
  );
}
