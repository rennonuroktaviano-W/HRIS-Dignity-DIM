import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/hero_card.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/message.dart';
import '../domain/plan.dart';
import 'plan_detail_page.dart';
import 'plan_form_page.dart';
import 'widgets/plan_route.dart';
import 'widgets/plan_week.dart';

class PlanPage extends StatefulWidget {
  const PlanPage({super.key});

  @override
  State<PlanPage> createState() => _PlanPageState();
}

class _PlanPageState extends State<PlanPage> {
  late DateTime _day = dateOnly(AppStateScope.read(context).now);

  /// Formulir dan detail mengembalikan daftar terbaru.
  Future<void> _open(Widget page, ValueChanged<List<Plan>> update) async {
    final plans = await Navigator.of(context)
        .push(AppRoutes.open<List<Plan>>(page));
    if (plans != null) update(plans);
  }

  Future<void> _toggle(Plan plan, ValueChanged<List<Plan>> update) async {
    final state = AppStateScope.read(context);
    try {
      update(
        await state.ask(
          (services) => services.setPlanDone(
            plan.id,
            isDone: !plan.isDone,
            result: plan.result,
          ),
        ),
      );
    } on ApiException catch (error) {
      if (mounted) showApiError(context, error);
    }
  }

  @override
  Widget build(BuildContext context) {
    final today = dateOnly(AppStateScope.of(context).now);
    return LoadedPage<List<Plan>>(
      title: 'Plan route',
      subtitle: 'Catatan rencanamu, HR hanya bisa melihat',
      load: (state) => state.ask((services) => services.plans()),
      bottomBuilder: (_, update) => AppButton(
        label: 'Tambah plan',
        icon: Icons.add_rounded,
        onPressed: () => _open(PlanFormPage(day: _day), update),
      ),
      builder: (plans, update) {
        final shown = [
          for (final plan in plans)
            if (isSameDay(plan.date, _day)) plan,
        ];
        return [
          PlanWeek(
            selected: _day,
            today: today,
            plans: plans,
            onChanged: (day) => setState(() => _day = day),
          ),
          _DaySummary(day: _day, today: today, plans: shown),
          if (shown.isNotEmpty)
            PlanRoute(
              key: ValueKey(_day),
              plans: shown,
              onOpen: (plan) => _open(PlanDetailPage(plan: plan), update),
              onToggle: (plan) => _toggle(plan, update),
            ),
        ];
      },
    );
  }
}

/// Hari yang dipilih dan seberapa jauh rutenya sudah dijalani.
class _DaySummary extends StatelessWidget {
  const _DaySummary({
    required this.day,
    required this.today,
    required this.plans,
  });

  final DateTime day;
  final DateTime today;
  final List<Plan> plans;

  @override
  Widget build(BuildContext context) {
    final done = plans.where((plan) => plan.isDone).length;
    final next = plans.where((plan) => !plan.isDone).firstOrNull;
    return HeroCard(
      patternSeed: 31,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: 6,
        children: [
          Padding(
            padding: const EdgeInsets.only(right: 84),
            child: Text(
              day == today ? 'Hari ini' : formatShortDay(day),
              style: AppText.title.copyWith(fontSize: 26, color: Colors.white),
            ),
          ),
          Padding(
            padding: const EdgeInsets.only(right: 84),
            child: Text(switch ((plans.length, next)) {
              (0, _) when day == today =>
                'Belum ada plan. Mau ngapain hari ini?',
              (0, _) => 'Belum ada plan di tanggal ini.',
              (_, null) => 'Semua plan selesai, mantap!',
              (_, final next?) => 'Berikutnya: ${next.title}',
            }),
          ),
          if (plans.isNotEmpty) ...[
            const SizedBox(height: 8),
            Padding(
              padding: const EdgeInsets.only(right: 84),
              child: AppProgress(value: done / plans.length, isOnDeep: true),
            ),
            Text('$done dari ${plans.length} selesai'),
          ],
        ],
      ),
    );
  }
}
