import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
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
import '../../../shared/widgets/person_avatar.dart';
import '../../../shared/widgets/press_scale.dart';
import '../../../shared/widgets/refresh.dart';
import '../domain/leave_request.dart';
import 'leave_labels.dart';

/// Pengajuan cuti anggota divisi untuk head-nya.
class TeamLeavePage extends StatelessWidget {
  const TeamLeavePage({super.key});

  @override
  Widget build(BuildContext context) {
    final team = AppStateScope.of(context).leave.team;
    final requests = team?.requests ?? const [];
    return AppPage(
      title: 'Pengajuan divisi',
      subtitle: team?.division,
      showBack: true,
      onRefresh: () => refreshPage(context),
      spacing: 12,
      children: [
        if (requests.isEmpty)
          const AppTile(
            title: 'Belum ada pengajuan',
            subtitle: 'Cuti dan izin yang dikirim ke kamu muncul di sini.',
          ),
        for (final item in requests)
          AppTile(
            leading: PersonAvatar(
              name: item.name,
              picture: item.picture,
              size: 46,
            ),
            title: item.name,
            subtitle:
                '${item.request.type.label}, ${item.request.days} hari\n'
                '${formatRange(item.request.start, item.request.end)}',
            trailing: leaveStatusTag(item.request.status),
            onTap: () =>
                Navigator.of(context)
                    .push(AppRoutes.open<void>(_ReviewPage(item))),
          ),
      ],
    );
  }
}

class _ReviewPage extends StatefulWidget {
  const _ReviewPage(this.item);

  final TeamLeave item;

  @override
  State<_ReviewPage> createState() => _ReviewPageState();
}

class _ReviewPageState extends State<_ReviewPage> with FormSubmit {
  static const _maxNote = 500;

  final _formKey = GlobalKey<FormState>();
  final _note = TextEditingController();
  bool _isRejecting = false;

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  Future<void> _decide({required bool isApproved}) async {
    // Penolakan harus punya alasan supaya jelas untuk anggotanya.
    _isRejecting = !isApproved;
    if (!_formKey.currentState!.validate()) return;
    await submit(
      (state) => state.reviewLeave(
        widget.item.id,
        isApproved: isApproved,
        note: _note.text.trim(),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final item = widget.item;
    final request = item.request;
    return Form(
      key: _formKey,
      child: AppPage(
        title: 'Periksa pengajuan',
        showBack: true,
        spacing: 12,
        children: [
          HeroCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 4,
              children: [
                Row(
                  spacing: 12,
                  children: [
                    PersonAvatar(
                      name: item.name,
                      picture: item.picture,
                      size: 56,
                    ),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item.name,
                            style: AppText.section.copyWith(
                              color: Colors.white,
                            ),
                          ),
                          Text(item.position),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Text(
                  '${request.type.label}, ${request.days} hari',
                  style: HeroCard.heading,
                ),
                Text(formatRange(request.start, request.end)),
              ],
            ),
          ),
          AppCard(
            radius: 24,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: 4,
              children: [
                const Text('Alasan', style: AppText.caption),
                Text(
                  request.reason,
                  style: const TextStyle(fontSize: 15, height: 1.5),
                ),
              ],
            ),
          ),
          if (item.photo case final photo?)
            PressScale(
              child: Semantics(
                button: true,
                label: 'Buka foto lampiran',
                child: GestureDetector(
                  onTap: () => openPhoto(context, photo),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(26),
                    child: Image(
                      image: photo,
                      height: 220,
                      fit: BoxFit.cover,
                      errorBuilder: (_, _, _) => const AppTile(
                        title: 'Foto tidak bisa dimuat',
                        subtitle: 'Tarik halaman sebelumnya untuk memuat lagi.',
                      ),
                    ),
                  ),
                ),
              ),
            ),
          if (request.status == LeaveStatus.pending) ...[
            AppField(
              label: 'Catatan (wajib kalau ditolak)',
              controller: _note,
              maxLines: 3,
              autocorrect: true,
              capitalization: TextCapitalization.sentences,
              validator: (value) => switch (value?.trim() ?? '') {
                '' when _isRejecting => 'Tulis alasan penolakan',
                final note when note.length > _maxNote =>
                  'Catatan paling panjang $_maxNote huruf',
                _ => null,
              },
            ),
            AppButton(
              label: 'Setujui',
              icon: Icons.check_rounded,
              isBusy: isSending,
              onPressed: () => _decide(isApproved: true),
            ),
            AppButton(
              label: 'Tolak',
              tone: ButtonTone.danger,
              isBusy: isSending,
              onPressed: () => _decide(isApproved: false),
            ),
          ] else
            AppTile(
              title: 'Sudah diputuskan',
              subtitle: request.reviewNote,
              trailing: leaveStatusTag(request.status),
            ),
        ],
      ),
    );
  }
}
