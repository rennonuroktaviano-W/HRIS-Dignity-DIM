import 'dart:async';

import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../announcement/presentation/announcement_page.dart';
import '../../attendance/presentation/attendance_page.dart';
import '../../leave/presentation/leave_page.dart';
import '../../notification/domain/app_notification.dart';
import '../../notification/presentation/notification_page.dart';
import '../../../shared/widgets/circle_reveal.dart';
import '../../../shared/widgets/press_scale.dart';
import '../../profile/presentation/profile_page.dart';
import 'services_page.dart';
import 'widgets/home_nav_bar.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  static const _leaveIndex = 2;
  static const _profileIndex = 3;
  static const _leaveTypes = [
    NotificationType.leave,
    NotificationType.teamLeave,
  ];

  int _index = 0;

  /// Titik yang diketuk, tempat halaman baru mulai terbuka.
  Offset _origin = Offset.zero;
  late final AppLifecycleListener _lifecycle;
  late final Timer _timer;
  late final ValueNotifier<bool> _hasOpenedPush;

  @override
  void initState() {
    super.initState();
    _lifecycle = AppLifecycleListener(onResume: _refresh);
    _timer = Timer.periodic(
      const Duration(minutes: 1),
      (_) => AppStateScope.read(context).checkNotifications(),
    );
    _hasOpenedPush = AppStateScope.read(context).hasOpenedPush
      ..addListener(_openNotifications);
    WidgetsBinding.instance.addPostFrameCallback((_) => _openNotifications());
  }

  @override
  void dispose() {
    _lifecycle.dispose();
    _timer.cancel();
    _hasOpenedPush.removeListener(_openNotifications);
    super.dispose();
  }

  void _refresh() => AppStateScope.read(context).refreshQuietly();

  /// Setelah notifikasi di luar aplikasi diketuk.
  void _openNotifications() {
    if (!mounted || !_hasOpenedPush.value) return;
    _hasOpenedPush.value = false;
    _refresh();
    Navigator.of(context).push(AppRoutes.open<void>(const NotificationPage()));
  }

  void _open(int index) {
    final screen = context.findRenderObject()! as RenderBox;
    setState(() {
      _index = index;
      _origin = switch (TapOrigin.center) {
        final center? => screen.globalToLocal(center),
        null => screen.size.center(Offset.zero),
      };
    });
    if (index == _leaveIndex) {
      AppStateScope.read(context).markSeen(_leaveTypes);
    }
    _refresh();
  }

  Widget _page() => switch (_index) {
    0 => AttendancePage(onOpenProfile: () => _open(_profileIndex)),
    1 => const AnnouncementPage(),
    2 => const LeavePage(),
    _ => const ProfilePage(),
  };

  /// Jumlah hal baru di setiap menu, urut dari kiri.
  List<int> _counts(AppState state) => [
    state.notifications.countUnread([
      NotificationType.attendance,
      for (final service in HomeService.values) ...service.notifications,
    ]),
    state.announcements.where((item) => !item.isRead).length,
    state.notifications.countUnread(_leaveTypes),
    0,
  ];

  @override
  Widget build(BuildContext context) => Scaffold(
    extendBody: true,
    // Halaman dibuat ulang agar animasi masuknya selalu diputar.
    body: AnimatedSwitcher(
      duration: Duration(
        milliseconds: MediaQuery.disableAnimationsOf(context) ? 0 : 520,
      ),
      layoutBuilder: (current, previous) =>
          Stack(fit: StackFit.expand, children: [...previous, ?current]),
      // Halaman lama diam di bawah sampai tertutup halaman baru.
      transitionBuilder: (child, animation) => CircleReveal(
        animation: child.key == ValueKey(_index)
            ? animation
            : kAlwaysCompleteAnimation,
        origin: _origin,
        child: child,
      ),
      child: KeyedSubtree(key: ValueKey(_index), child: _page()),
    ),
    bottomNavigationBar: HomeNavBar(
      index: _index,
      onChanged: _open,
      counts: _counts(AppStateScope.of(context)),
    ),
  );
}
