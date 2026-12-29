/// Fitur yang dibahas sebuah notifikasi. [code] sama dengan nama di server.
enum NotificationType {
  announcement('announcement'),
  attendance('attendance'),
  leave('leave'),
  teamLeave('team_leave'),
  ticket('ticket'),
  medical('medical'),
  payslip('payslip'),
  performance('performance'),
  resign('resign'),
  regulation('regulation'),
  facility('facility');

  const NotificationType(this.code);

  final String code;

  /// Kosong untuk jenis yang belum dikenal versi aplikasi ini.
  static NotificationType? fromCode(Object? code) =>
      values.where((type) => type.code == code).firstOrNull;
}

class AppNotification {
  const AppNotification({
    required this.id,
    required this.type,
    required this.title,
    required this.body,
    required this.sentAt,
    this.targetId,
    this.isRead = false,
  });

  final int id;
  final NotificationType type;
  final String title;
  final String body;
  final DateTime sentAt;

  /// Hal yang dibahas, misalnya nomor pengumuman.
  final int? targetId;
  final bool isRead;

  AppNotification asRead() => AppNotification(
    id: id,
    type: type,
    title: title,
    body: body,
    sentAt: sentAt,
    targetId: targetId,
    isRead: true,
  );
}

/// Notifikasi terbaru dan jumlah yang belum dilihat di setiap fitur.
class NotificationOverview {
  const NotificationOverview({this.items = const [], this.unread = const {}});

  final List<AppNotification> items;

  /// Bisa lebih banyak dari [items], karena daftarnya dibatasi.
  final Map<NotificationType, int> unread;

  int get totalUnread => countUnread(NotificationType.values);

  int countUnread(Iterable<NotificationType> types) =>
      types.fold(0, (total, type) => total + (unread[type] ?? 0));

  NotificationOverview markRead(Iterable<NotificationType> types) =>
      NotificationOverview(
        items: [
          for (final item in items)
            types.contains(item.type) ? item.asRead() : item,
        ],
        unread: {
          for (final MapEntry(:key, :value) in unread.entries)
            if (!types.contains(key)) key: value,
        },
      );
}
