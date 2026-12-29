import 'package:hris_dignity_dim/features/notification/domain/app_notification.dart';

/// Notifikasi untuk tes.
final sampleNotifications = NotificationOverview(
  items: [
    AppNotification(
      id: 4,
      type: NotificationType.announcement,
      targetId: 1,
      title: 'Libur Tahun Baru',
      body: 'Kantor libur Jumat, 1 Januari 2027. Masuk lagi hari Senin.',
      sentAt: DateTime(2026, 12, 28, 7, 30),
    ),
    AppNotification(
      id: 3,
      type: NotificationType.payslip,
      title: 'Slip gaji Desember 2026',
      body: 'Slip gajimu sudah bisa dibuka.',
      sentAt: DateTime(2026, 12, 27, 16, 5),
    ),
    AppNotification(
      id: 2,
      type: NotificationType.leave,
      title: 'Izin disetujui',
      body: '21 Desember 2026',
      sentAt: DateTime(2026, 12, 18, 10, 12),
    ),
    AppNotification(
      id: 1,
      type: NotificationType.performance,
      title: 'Target baru Desember 2026',
      body: 'Polis baru, 20 polis',
      sentAt: DateTime(2026, 12, 1, 9),
      isRead: true,
    ),
  ],
  unread: const {
    NotificationType.announcement: 1,
    NotificationType.payslip: 1,
    NotificationType.leave: 1,
  },
);
