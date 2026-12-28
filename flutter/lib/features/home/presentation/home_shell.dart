import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../announcement/presentation/announcement_page.dart';
import '../../attendance/presentation/attendance_page.dart';
import '../../leave/presentation/leave_page.dart';
import '../../profile/presentation/profile_page.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  static const _tabs = [
    (label: 'Absen', icon: Icons.schedule_rounded, page: AttendancePage()),
    (label: 'Info', icon: Icons.campaign_outlined, page: AnnouncementPage()),
    (label: 'Cuti', icon: Icons.calendar_today_rounded, page: LeavePage()),
    (label: 'Profil', icon: Icons.person_outline_rounded, page: ProfilePage()),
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
    body: KeyedSubtree(key: ValueKey(_index), child: _tabs[_index].page),
    bottomNavigationBar: SafeArea(
      minimum: const EdgeInsets.fromLTRB(16, 0, 16, 18),
      child: _NavigationBar(
        index: _index,
        onChanged: _open,
        items: [for (final tab in _tabs) (label: tab.label, icon: tab.icon)],
      ),
    ),
  );
}

class _NavigationBar extends StatelessWidget {
  const _NavigationBar({
    required this.index,
    required this.onChanged,
    required this.items,
  });

  final int index;
  final ValueChanged<int> onChanged;
  final List<({String label, IconData icon})> items;

  @override
  Widget build(BuildContext context) {
    final duration = Duration(
      milliseconds: MediaQuery.disableAnimationsOf(context) ? 0 : 480,
    );
    return Material(
      color: AppColors.navy,
      borderRadius: BorderRadius.circular(28),
      clipBehavior: Clip.antiAlias,
      child: Padding(
        padding: const EdgeInsets.all(8),
        child: SizedBox(
          height: 56,
          child: Stack(
            children: [
              AnimatedAlign(
                alignment: Alignment(index / (items.length - 1) * 2 - 1, 0),
                duration: duration,
                curve: Curves.easeOutBack,
                child: FractionallySizedBox(
                  widthFactor: 1 / items.length,
                  heightFactor: 1,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: AppColors.orange,
                      borderRadius: BorderRadius.circular(20),
                    ),
                  ),
                ),
              ),
              Row(
                children: [
                  for (final (i, item) in items.indexed)
                    Expanded(child: _item(item, i)),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _item(({String label, IconData icon}) item, int i) {
    final selected = i == index;
    final color = selected ? AppColors.navy : const Color(0xFFC6D4EF);
    return Semantics(
      selected: selected,
      button: true,
      child: InkWell(
        onTap: () => onChanged(i),
        borderRadius: BorderRadius.circular(20),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          spacing: 3,
          children: [
            Icon(item.icon, color: color, size: 23),
            Text(
              item.label,
              maxLines: 1,
              textScaler: TextScaler.noScaling,
              style: TextStyle(
                fontSize: 12,
                color: color,
                fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
