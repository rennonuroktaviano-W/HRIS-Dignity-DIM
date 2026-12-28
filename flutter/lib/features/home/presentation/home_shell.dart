import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../announcement/presentation/announcement_page.dart';
import '../../attendance/presentation/attendance_page.dart';
import '../../leave/presentation/leave_page.dart';
import '../../profile/presentation/profile_page.dart';
import 'widgets/home_nav_bar.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  static const _pages = [
    AttendancePage(),
    AnnouncementPage(),
    LeavePage(),
    ProfilePage(),
  ];

  int _index = 0;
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
    setState(() => _index = index);
    _refresh();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    extendBody: true,
    // Halaman dibuat ulang agar animasi masuknya selalu diputar.
    body: KeyedSubtree(key: ValueKey(_index), child: _pages[_index]),
    bottomNavigationBar: Stack(
      children: [
        // Isi halaman meredup di belakang menu kaca.
        Positioned.fill(
          child: IgnorePointer(
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  stops: const [0, 0.4, 0.88],
                  colors: [
                    AppColors.background.withValues(alpha: 0),
                    AppColors.background.withValues(alpha: 0.82),
                    AppColors.background,
                  ],
                ),
              ),
            ),
          ),
        ),
        SafeArea(
          minimum: const EdgeInsets.fromLTRB(16, 0, 16, 16),
          child: HomeNavBar(
            index: _index,
            onChanged: _open,
            unread: AppStateScope.of(context).announcements
                .where((item) => !item.isRead)
                .length,
          ),
        ),
      ],
    ),
  );
}
