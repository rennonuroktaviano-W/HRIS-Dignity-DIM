import 'package:flutter/material.dart';

import '../../../../app/app_routes.dart';
import '../../../../app/app_state.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/widgets/app_button.dart';
import '../../../../shared/widgets/glass.dart';
import '../../../company/presentation/company_page.dart';
import '../../../company/presentation/regulation_page.dart';
import '../../../document/presentation/document_page.dart';
import '../../../medical/presentation/medical_page.dart';
import '../../../payslip/presentation/payslip_page.dart';
import '../../../performance/presentation/performance_page.dart';
import '../../../resign/presentation/resign_page.dart';
import '../../../ticket/presentation/ticket_page.dart';
import '../../../visit/presentation/visit_page.dart';

typedef _Menu = ({
  String label,
  IconData icon,
  Color color,
  Color foreground,
  Widget page,
});

/// Semua menu tambahan di beranda. Menu baru cukup ditambah ke [_menus].
class MenuGrid extends StatelessWidget {
  const MenuGrid({super.key});

  static const _perRow = 3;

  static const List<_Menu> _menus = [
    (
      label: 'Tiket HR',
      icon: Icons.support_agent_rounded,
      color: AppColors.navyBright,
      foreground: Colors.white,
      page: TicketPage(),
    ),
    (
      label: 'Route plan',
      icon: Icons.route_rounded,
      color: AppColors.silver,
      foreground: AppColors.ink,
      page: VisitPage(),
    ),
    (
      label: 'Medical',
      icon: Icons.medical_services_rounded,
      color: AppColors.segment,
      foreground: AppColors.text,
      page: MedicalPage(),
    ),
    (
      label: 'Pay slip',
      icon: Icons.receipt_long_rounded,
      color: AppColors.silver,
      foreground: AppColors.ink,
      page: PayslipPage(),
    ),
    (
      label: 'Dokumen',
      icon: Icons.folder_shared_rounded,
      color: AppColors.navyBright,
      foreground: Colors.white,
      page: DocumentPage(),
    ),
    (
      label: 'Kinerja',
      icon: Icons.insights_rounded,
      color: AppColors.segment,
      foreground: AppColors.text,
      page: PerformancePage(),
    ),
    (
      label: 'Resign',
      icon: Icons.waving_hand_rounded,
      color: AppColors.navyBright,
      foreground: Colors.white,
      page: ResignPage(),
    ),
    (
      label: 'Profil perusahaan',
      icon: Icons.apartment_rounded,
      color: AppColors.segment,
      foreground: AppColors.text,
      page: CompanyPage(),
    ),
    (
      label: 'Peraturan',
      icon: Icons.gavel_rounded,
      color: AppColors.navyBright,
      foreground: Colors.white,
      page: RegulationPage(),
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final hasResign = AppStateScope.of(context).activeResign != null;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 12,
      children: [
        const Text('Menu lainnya', style: AppText.section),
        for (var start = 0; start < _menus.length; start += _perRow)
          IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: 10,
              children: [
                for (var i = start; i < start + _perRow; i++)
                  Expanded(
                    child: i < _menus.length
                        ? _MenuCard(
                            _menus[i],
                            // Titik kecil menandai pengajuan yang berjalan.
                            isMarked: hasResign && _menus[i].page is ResignPage,
                          )
                        : const SizedBox(),
                  ),
              ],
            ),
          ),
      ],
    );
  }
}

class _MenuCard extends StatelessWidget {
  const _MenuCard(this.menu, {required this.isMarked});

  final _Menu menu;
  final bool isMarked;

  @override
  Widget build(BuildContext context) => PressScale(
    child: GlassCard(
      radius: BorderRadius.circular(22),
      onTap: () => Navigator.of(context).push(AppRoutes.slide<void>(menu.page)),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(6, 16, 6, 14),
        child: Column(
          spacing: 10,
          children: [
            Badge(
              isLabelVisible: isMarked,
              backgroundColor: AppColors.accent,
              smallSize: 12,
              child: Container(
                width: 54,
                height: 54,
                decoration: BoxDecoration(
                  color: menu.color,
                  borderRadius: BorderRadius.circular(18),
                ),
                child: Icon(menu.icon, color: menu.foreground, size: 28),
              ),
            ),
            Text(
              menu.label,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 13,
                height: 1.3,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
