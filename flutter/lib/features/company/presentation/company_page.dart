import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../shared/models/company.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/company_logo.dart';
import '../../../shared/widgets/logo_arc.dart';
import '../../../shared/widgets/open_link.dart';
import '../../../shared/widgets/refresh.dart';

class CompanyPage extends StatelessWidget {
  const CompanyPage({super.key});

  @override
  Widget build(BuildContext context) {
    final company = AppStateScope.of(context).company;
    return AppPage(
      title: 'Profil perusahaan',
      showBack: true,
      onRefresh: () => refreshPage(context),
      spacing: 12,
      children: [
        if (company == null)
          const AppTile(
            title: 'Profil belum termuat',
            subtitle: 'Tarik halaman ke bawah untuk memuat lagi.',
          )
        else ...[
          _Header(company),
          ..._contacts(context, company),
        ],
      ],
    );
  }

  List<Widget> _contacts(BuildContext context, Company company) => [
    for (final (icon, label, value, link) in [
      (
        Icons.call_outlined,
        'Telepon',
        company.phone,
        (String text) =>
            Uri(scheme: 'tel', path: text.replaceAll(RegExp(r'[^\d+]'), '')),
      ),
      (
        Icons.mail_outline_rounded,
        'Email',
        company.email,
        (String text) => Uri(scheme: 'mailto', path: text),
      ),
      (
        Icons.language_rounded,
        'Website',
        company.website,
        (String text) =>
            Uri.tryParse(text.contains('://') ? text : 'https://$text'),
      ),
      (
        Icons.location_on_outlined,
        'Alamat',
        company.address,
        (String text) => Uri.https('www.google.com', '/maps/search/', {
          'api': '1',
          'query': text,
        }),
      ),
    ])
      if (value != null)
        AppTile(
          icon: icon,
          title: value,
          subtitle: label,
          trailing: const Icon(Icons.chevron_right_rounded),
          onTap: switch (link(value)) {
            final link? => () => openLink(context, link),
            null => null,
          },
        ),
  ];
}

class _Header extends StatelessWidget {
  const _Header(this.company);

  final Company company;

  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(28),
    child: ColoredBox(
      color: AppColors.navy,
      child: Stack(
        children: [
          const Positioned(right: -80, top: -70, child: LogoArc(width: 230)),
          Padding(
            padding: const EdgeInsets.all(22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (company.logo case final logo?)
                  Align(
                    alignment: Alignment.centerLeft,
                    child: CompanyLogo(bytes: logo, size: 92),
                  )
                else
                  const SizedBox(height: 70),
                const SizedBox(height: 26),
                Text(
                  company.name,
                  style: const TextStyle(
                    fontSize: 26,
                    height: 1.25,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -0.6,
                    color: Colors.white,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    ),
  );
}
