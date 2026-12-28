import 'dart:async';

import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/models/company.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/company_logo.dart';
import '../../../shared/widgets/employee_card.dart';
import '../../auth/presentation/login_page.dart';
import 'change_password_page.dart';

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  double _turns = 0;

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final employee = state.employee;
    return AppPage(
      title: 'Profil',
      children: [
        Semantics(
          button: true,
          label: 'Kartu karyawan, ketuk untuk membalik',
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: EmployeeCard(
              name: employee.name,
              companyCode: employee.companyCode,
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
                    style: const TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  Text(employee.position),
                  Text('Perusahaan ${employee.companyCode}'),
                ],
              ),
            ),
          ),
        ),
        const Text(
          'Ketuk kartu untuk membaliknya',
          textAlign: TextAlign.center,
          style: AppText.caption,
        ),
        _panel([
          _row('NIK', employee.employeeId),
          _row('Jabatan', employee.position),
          _row('Divisi', employee.division),
          _row('Atasan', employee.manager ?? 'Belum diatur'),
          _row('Bergabung', switch (employee.joinedAt) {
            final date? => formatDate(date),
            null => 'Belum diatur',
          }),
        ]),
        if (state.company case final company?) _companyPanel(company),
        Column(
          spacing: 10,
          children: [
            AppTile(
              title: 'Ubah password',
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () =>
                  Navigator.of(context)
                      .push(AppRoutes.slide<void>(const ChangePasswordPage())),
            ),
            Builder(
              builder: (context) => AppTile(
                title: 'Keluar',
                color: AppColors.dangerSoft,
                foreground: AppColors.danger,
                trailing: const Icon(Icons.logout_rounded),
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
      ],
    );
  }

  Widget _panel(List<Widget> children) => DecoratedBox(
    decoration: BoxDecoration(
      color: AppColors.surface,
      borderRadius: BorderRadius.circular(22),
    ),
    child: Padding(
      padding: const EdgeInsets.all(18),
      child: Column(spacing: 13, children: children),
    ),
  );

  Widget _companyPanel(Company company) => _panel([
    Row(
      spacing: 12,
      children: [
        if (company.logo case final logo?) CompanyLogo(bytes: logo, size: 56),
        Expanded(child: Text(company.name, style: AppText.item)),
      ],
    ),
    for (final (label, value) in [
      ('Telepon', company.phone),
      ('Email', company.email),
      ('Website', company.website),
      ('Alamat', company.address),
    ])
      if (value != null) _row(label, value),
  ]);

  Widget _row(String label, String value) => Row(
    crossAxisAlignment: CrossAxisAlignment.start,
    spacing: 12,
    children: [
      Text(label, style: const TextStyle(fontSize: 15, color: AppColors.muted)),
      Expanded(
        child: Text(value, textAlign: TextAlign.end, style: AppText.item),
      ),
    ],
  );
}
