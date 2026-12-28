import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../announcement/presentation/announcement_page.dart';
import '../../attendance/presentation/attendance_page.dart';
import '../../leave/presentation/leave_page.dart';
import '../../../shared/widgets/circle_reveal.dart';
import '../../../shared/widgets/press_scale.dart';
import '../../profile/presentation/profile_page.dart';
import 'widgets/home_nav_bar.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  static const _profileIndex = 3;

  int _index = 0;

  /// Titik yang diketuk, tempat halaman baru mulai terbuka.
  Offset _origin = Offset.zero;
  late final AppLifecycleListener _lifecycle;

  @override
  void initState() {
    super.initState();
    _lifecycle = AppLifecycleListener(onResume: _refresh);
  }

  @override
  void dispose() {
    _lifecycle.dispose();
    super.dispose();
  }

  void _refresh() => AppStateScope.read(context).refreshQuietly();

  void _open(int index) {
    final screen = context.findRenderObject()! as RenderBox;
    setState(() {
      _index = index;
      _origin = switch (TapOrigin.center) {
        final center? => screen.globalToLocal(center),
        null => screen.size.center(Offset.zero),
      };
    });
    _refresh();
  }

  Widget _page() => switch (_index) {
    0 => AttendancePage(onOpenProfile: () => _open(_profileIndex)),
    1 => const AnnouncementPage(),
    2 => const LeavePage(),
    _ => const ProfilePage(),
  };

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
      unread: AppStateScope.of(context).announcements
          .where((item) => !item.isRead)
          .length,
    ),
  );
}
