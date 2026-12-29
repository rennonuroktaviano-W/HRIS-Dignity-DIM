import 'dart:async';

import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/config/app_config.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/employee_card.dart';
import '../../auth/presentation/login_page.dart';
import '../../company/presentation/company_page.dart';
import 'change_password_page.dart';
import 'picture_page.dart';

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  double _turns = 0;

  Future<void> _push(Widget page) =>
      Navigator.of(context).push(AppRoutes.open<void>(page));

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final employee = state.employee;
    return AppPage(
      title: 'Profil',
      spacing: 14,
      children: [
        Semantics(
          button: true,
          label: 'Kartu karyawan, ketuk untuk membalik',
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: EmployeeCard(
              name: employee.name,
              picture: employee.picture,
              caption: employee.position,
              heading: state.company?.name ?? employee.companyCode,
              logo: state.company?.logo,
              turns: _turns,
              onTap: () => setState(() => _turns += 0.5),
              back: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: 6,
                children: [
                  Text(
                    'NIK ${employee.employeeId}',
                    style: AppText.title.copyWith(fontSize: 23),
                  ),
                  Text(employee.position),
                  Text('Perusahaan ${employee.companyCode}'),
                ],
              ),
            ),
          ),
        ),
        const Text(
          AppConfig.isDemo
              ? 'Mode contoh, ini bukan data asli dari HR'
              : 'Ketuk kartu untuk membaliknya',
          textAlign: TextAlign.center,
          style: AppText.caption,
        ),
        TileGroup(
          children: [
            AppTile(
              icon: Icons.add_a_photo_outlined,
              title: 'Ganti foto profil',
              subtitle: 'Pilih avatar atau foto dari galeri',
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => _push(const PicturePage()),
            ),
          ],
        ),
        TileGroup(
          children: [
            for (final (icon, value, label) in [
              (Icons.badge_outlined, employee.employeeId, 'NIK'),
              (Icons.work_outline_rounded, employee.position, 'Jabatan'),
              (Icons.account_tree_outlined, employee.division, 'Divisi'),
              (
                Icons.supervisor_account_outlined,
                employee.manager ?? 'Belum diatur',
                'Atasan',
              ),
              (
                Icons.event_available_outlined,
                switch (employee.joinedAt) {
                  final date? => formatDate(date),
                  null => 'Belum diatur',
                },
                'Bergabung',
              ),
            ])
              AppTile(icon: icon, title: value, subtitle: label),
          ],
        ),
        TileGroup(
          children: [
            AppTile(
              icon: Icons.lock_outline_rounded,
              title: 'Ubah password',
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => _push(const ChangePasswordPage()),
            ),
            AppTile(
              icon: Icons.apartment_rounded,
              title: 'Tentang perusahaan',
              subtitle: 'Kontak dan alamat',
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => _push(const CompanyPage()),
            ),
            Builder(
              builder: (context) => AppTile(
                icon: Icons.logout_rounded,
                tone: Tone.danger,
                title: 'Keluar',
                subtitle: 'Perlu login lagi nanti',
                onTap: () {
                  unawaited(AppStateScope.read(context).signOut());
                  Navigator.of(context).pushAndRemoveUntil(
                    AppRoutes.reveal<void>(context, const LoginPage()),
                    (_) => false,
                  );
                },
              ),
            ),
          ],
        ),
        const Text(
          '${AppConfig.appName} versi ${AppConfig.version}',
          textAlign: TextAlign.center,
          style: AppText.caption,
        ),
      ],
    );
  }
}
