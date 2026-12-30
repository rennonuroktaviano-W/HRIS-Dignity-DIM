import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/person_avatar.dart';
import '../domain/leave_request.dart';

/// Memilih rekan yang menyetujui. Ditutup dengan [Colleague] yang diketuk.
class ApproverPage extends StatelessWidget {
  const ApproverPage({super.key});

  @override
  Widget build(BuildContext context) => LoadedPage<List<Colleague>>(
    title: 'Pilih karyawan',
    subtitle: 'Yang akan menyetujui pengajuanmu',
    load: (state) => state.leaveApprovers(),
    builder: (colleagues, _) => [_Colleagues(colleagues)],
  );
}

class _Colleagues extends StatefulWidget {
  const _Colleagues(this.colleagues);

  final List<Colleague> colleagues;

  @override
  State<_Colleagues> createState() => _ColleaguesState();
}

class _ColleaguesState extends State<_Colleagues> {
  /// Sisanya dicari lewat nama, supaya daftar panjang tetap ringan.
  static const _limit = 50;

  final _search = TextEditingController();

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final query = _search.text.trim().toLowerCase();
    final found = [
      for (final colleague in widget.colleagues)
        if (colleague.name.toLowerCase().contains(query)) colleague,
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 12,
      children: [
        AppField(
          label: 'Cari nama',
          icon: Icons.search_rounded,
          controller: _search,
          onChanged: (_) => setState(() {}),
        ),
        if (found.isEmpty)
          const AppTile(
            title: 'Tidak ada yang cocok',
            subtitle: 'Coba nama lain, atau kirim ke HR.',
          )
        else
          TileGroup(
            children: [
              for (final colleague in found.take(_limit))
                AppTile(
                  leading: PersonAvatar(
                    name: colleague.name,
                    picture: colleague.picture,
                    size: 44,
                  ),
                  title: colleague.name,
                  subtitle: colleague.position,
                  onTap: () => Navigator.pop(context, colleague),
                ),
            ],
          ),
        if (found.length > _limit)
          const Text(
            'Ketik nama untuk mencari yang lain.',
            textAlign: TextAlign.center,
            style: AppText.caption,
          ),
      ],
    );
  }
}
