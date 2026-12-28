import 'package:flutter/material.dart';

import '../../../../app/app_state.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../services/api_client.dart';
import '../../../../services/push/push_service.dart';
import '../../../../shared/widgets/app_button.dart';
import '../../../../shared/widgets/app_card.dart';
import '../../../../shared/widgets/app_tile.dart';
import '../../../../shared/widgets/message.dart';

/// Ajakan menyalakan notifikasi. Hilang sendiri setelah menyala.
class PushCard extends StatefulWidget {
  const PushCard({super.key});

  @override
  State<PushCard> createState() => _PushCardState();
}

class _PushCardState extends State<PushCard> {
  bool _isBusy = false;

  Future<void> _enable() async {
    setState(() => _isBusy = true);
    String? message;
    try {
      final isOn = await AppStateScope.read(context).enablePush();
      if (isOn) message = 'Notifikasi sudah menyala';
    } on ApiException catch (error) {
      message = error.message;
    }
    if (!mounted) return;
    setState(() => _isBusy = false);
    if (message != null) showMessage(context, message);
  }

  @override
  Widget build(BuildContext context) => switch (AppStateScope.of(context)
      .pushPermission) {
    PushPermission.unavailable ||
    PushPermission.granted => const SizedBox.shrink(),
    PushPermission.needsInstall => const AppTile(
      icon: Icons.add_to_home_screen_rounded,
      tone: Tone.info,
      title: 'Pasang dulu ke layar utama',
      subtitle:
          'Di Safari, ketuk Bagikan lalu Tambahkan ke Layar Utama. Setelah '
          'itu notifikasi bisa dinyalakan.',
    ),
    PushPermission.blocked => const AppTile(
      icon: Icons.notifications_off_outlined,
      tone: Tone.warning,
      title: 'Notifikasi diblokir',
      subtitle:
          'Izinkan notifikasi Dignity HRIS di pengaturan HP atau browser.',
    ),
    PushPermission.ask => AppCard(
      color: AppColors.deep,
      radius: 28,
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 6,
        children: [
          Text(
            'Jangan sampai ketinggalan',
            style: AppText.title.copyWith(fontSize: 21, color: Colors.white),
          ),
          Text(
            'Kabar dari HR tetap masuk walaupun aplikasinya ditutup.',
            style: TextStyle(
              fontSize: 15,
              height: 1.45,
              color: AppColors.onDeep,
            ),
          ),
          const SizedBox(height: 8),
          AppButton(
            label: 'Nyalakan notifikasi',
            icon: Icons.notifications_active_outlined,
            tone: ButtonTone.highlight,
            isBusy: _isBusy,
            onPressed: _enable,
          ),
        ],
      ),
    ),
  };
}
