import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/count_badge.dart';
import '../../../shared/widgets/press_scale.dart';
import '../../company/presentation/company_page.dart';
import '../../company/presentation/regulation_page.dart';
import '../../document/presentation/document_page.dart';
import '../../facility/presentation/facility_page.dart';
import '../../medical/presentation/medical_page.dart';
import '../../notification/domain/app_notification.dart';
import '../../payslip/presentation/payslip_page.dart';
import '../../performance/presentation/performance_page.dart';
import '../../plan/presentation/plan_page.dart';
import '../../resign/presentation/resign_page.dart';
import '../../ticket/presentation/ticket_page.dart';

/// Layanan untuk karyawan. Layanan baru cukup ditambah di sini.
enum HomeService {
  ticket('Tiket HR', Icons.confirmation_number_outlined, TicketPage(), [
    NotificationType.ticket,
  ]),
  plan('Plan route', Icons.route_rounded, PlanPage()),
  medical('Medical', Icons.medical_services_outlined, MedicalPage(), [
    NotificationType.medical,
  ]),
  payslip('Slip gaji', Icons.receipt_long_outlined, PayslipPage(), [
    NotificationType.payslip,
  ]),
  document('Dokumen', Icons.folder_outlined, DocumentPage()),
  performance('Kinerja', Icons.bar_chart_rounded, PerformancePage(), [
    NotificationType.performance,
  ]),
  facility('Pinjam barang', Icons.inventory_2_outlined, FacilityPage(), [
    NotificationType.facility,
  ]),
  resign('Resign', Icons.door_front_door_outlined, ResignPage(), [
    NotificationType.resign,
  ]),
  company('Perusahaan', Icons.apartment_rounded, CompanyPage()),
  regulation('Peraturan', Icons.menu_book_rounded, RegulationPage(), [
    NotificationType.regulation,
  ]);

  const HomeService(
    this.label,
    this.icon,
    this.page, [
    this.notifications = const [],
  ]);

  final String label;
  final IconData icon;
  final Widget page;

  /// Kabar yang dianggap sudah dilihat setelah layanan ini dibuka.
  final List<NotificationType> notifications;

  void open(BuildContext context) {
    AppStateScope.read(context).markSeen(notifications);
    Navigator.of(context).push(AppRoutes.open<void>(page));
  }
}

class ServicesPage extends StatelessWidget {
  const ServicesPage({super.key});

  static const _perRow = 3;

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final hasResign = state.activeResign != null;
    const services = HomeService.values;
    return AppPage(
      title: 'Layanan',
      showBack: true,
      spacing: 12,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: AppCard(
            color: AppColors.highlight,
            radius: 28,
            padding: const EdgeInsets.all(20),
            onTap: () => HomeService.ticket.open(context),
            child: Row(
              spacing: 14,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    spacing: 4,
                    children: [
                      Text(
                        'Ada yang mau ditanya?',
                        style: AppText.title.copyWith(fontSize: 21),
                      ),
                      const Text('Kirim tiket ke HR', style: AppText.item),
                    ],
                  ),
                ),
                CircleAvatar(
                  radius: 26,
                  backgroundColor: AppColors.deep,
                  child: PressTilt(
                    child: Icon(
                      Icons.arrow_forward_rounded,
                      color: AppColors.highlight,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        for (var start = 0; start < services.length; start += _perRow)
          IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: 12,
              children: [
                for (final service in services.skip(start).take(_perRow))
                  Expanded(
                    child: _ServiceCard(
                      service,
                      // Titik kecil menandai pengajuan yang berjalan.
                      isMarked: hasResign && service == HomeService.resign,
                      count: state.notifications.countUnread(
                        service.notifications,
                      ),
                    ),
                  ),
                // Baris terakhir yang belum penuh tetap selebar baris lain.
                for (
                  var index = services.length;
                  index < start + _perRow;
                  index++
                )
                  const Expanded(child: SizedBox()),
              ],
            ),
          ),
      ],
    );
  }
}

class _ServiceCard extends StatelessWidget {
  const _ServiceCard(
    this.service, {
    required this.isMarked,
    required this.count,
  });

  final HomeService service;
  final bool isMarked;

  /// Kabar yang belum dilihat.
  final int count;

  @override
  Widget build(BuildContext context) => AppCard(
    padding: const EdgeInsets.all(12),
    onTap: () => service.open(context),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      spacing: 22,
      children: [
        CountBadge(
          count: count,
          child: Badge(
            isLabelVisible: isMarked && count == 0,
            backgroundColor: AppColors.primary,
            smallSize: 12,
            child: IconTile(service.icon, size: 46),
          ),
        ),
        Text(
          service.label,
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
          style: AppText.item.copyWith(fontSize: 14, height: 1.3),
        ),
      ],
    ),
  );
}
