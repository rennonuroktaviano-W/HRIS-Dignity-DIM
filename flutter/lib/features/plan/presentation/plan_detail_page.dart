import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_field.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/attachment_list.dart';
import '../../../shared/widgets/form_submit.dart';
import '../../../shared/widgets/hero_card.dart';
import '../../../shared/widgets/open_link.dart';
import '../../../shared/widgets/popups.dart';
import '../domain/plan.dart';
import 'plan_form_page.dart';
import 'widgets/plan_route.dart';

/// Isi satu plan sekaligus tempat menandainya selesai.
class PlanDetailPage extends StatefulWidget {
  const PlanDetailPage({required this.plan, super.key});

  final Plan plan;

  @override
  State<PlanDetailPage> createState() => _PlanDetailPageState();
}

class _PlanDetailPageState extends State<PlanDetailPage> with FormSubmit {
  static const _maxResult = 1000;

  final _formKey = GlobalKey<FormState>();
  final _result = TextEditingController();

  @override
  void dispose() {
    _result.dispose();
    super.dispose();
  }

  Future<void> _setDone({required bool isDone}) async {
    if (!_formKey.currentState!.validate()) return;
    final result = _result.text.trim();
    await submit(
      (state) => state.ask(
        (services) => services.setPlanDone(
          widget.plan.id,
          isDone: isDone,
          result: isDone && result.isNotEmpty ? result : null,
        ),
      ),
    );
  }

  Future<void> _edit() async {
    final navigator = Navigator.of(context);
    final plans = await navigator.push(
      AppRoutes.open<List<Plan>>(
        PlanFormPage(day: widget.plan.date, plan: widget.plan),
      ),
    );
    if (plans != null && mounted) navigator.pop(plans);
  }

  Future<void> _delete() async {
    final isSure = await confirm(
      context,
      title: 'Hapus plan ini?',
      message: 'Catatan dan lampirannya ikut terhapus.',
      action: 'Ya, hapus',
      isDanger: true,
    );
    if (!isSure || !mounted) return;
    await submit(
      (state) => state.ask((services) => services.deletePlan(widget.plan.id)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final plan = widget.plan;
    return Form(
      key: _formKey,
      autovalidateMode: AutovalidateMode.onUserInteractionIfError,
      child: AppPage(
        title: 'Detail plan',
        subtitle: formatDayDate(plan.date),
        showBack: true,
        spacing: 12,
        children: [
          HeroCard(
            patternSeed: 31,
            child: Padding(
              padding: const EdgeInsets.only(right: 84),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: 4,
                children: [
                  CircleAvatar(
                    radius: 24,
                    backgroundColor: AppColors.highlight,
                    child: Icon(planIcon(plan.category), color: AppColors.deep),
                  ),
                  const SizedBox(height: 12),
                  Text(plan.title, style: HeroCard.heading),
                  Text('${plan.category.label}, ${plan.timeLabel}'),
                ],
              ),
            ),
          ),
          if (plan.place case final place?)
            AppTile(
              icon: Icons.map_outlined,
              title: place,
              subtitle: 'Buka di peta',
              trailing: const Icon(Icons.open_in_new_rounded),
              onTap: () => openLink(context, mapLink(place)),
            ),
          if (plan.note case final note?) _Text(label: 'Catatan', text: note),
          if (plan.files.isNotEmpty) AttachmentList(plan.files),
          if (plan.isDone) ...[
            if (plan.result case final result?)
              _Text(label: 'Hasilnya', text: result),
            AppButton(
              label: 'Belum selesai',
              tone: ButtonTone.highlight,
              isBusy: isSending,
              onPressed: () => _setDone(isDone: false),
            ),
          ] else ...[
            AppField(
              label: 'Hasilnya (opsional)',
              hint: 'Contoh: Bu Rina setuju perpanjang',
              controller: _result,
              maxLines: 3,
              autocorrect: true,
              capitalization: TextCapitalization.sentences,
              validator: (value) => (value?.trim().length ?? 0) > _maxResult
                  ? 'Isian paling panjang $_maxResult huruf'
                  : null,
            ),
            AppButton(
              label: 'Tandai selesai',
              icon: Icons.check_rounded,
              isBusy: isSending,
              onPressed: () => _setDone(isDone: true),
            ),
          ],
          TileGroup(
            children: [
              AppTile(
                icon: Icons.edit_outlined,
                title: 'Ubah plan',
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: _edit,
              ),
              AppTile(
                icon: Icons.delete_outline_rounded,
                tone: Tone.danger,
                title: 'Hapus plan',
                onTap: _delete,
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _Text extends StatelessWidget {
  const _Text({required this.label, required this.text});

  final String label;
  final String text;

  @override
  Widget build(BuildContext context) => AppCard(
    radius: 24,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 4,
      children: [
        Text(label, style: AppText.caption),
        Text(text, style: const TextStyle(fontSize: 15, height: 1.5)),
      ],
    ),
  );
}
