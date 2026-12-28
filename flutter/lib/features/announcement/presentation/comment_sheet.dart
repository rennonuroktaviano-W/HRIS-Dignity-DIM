import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/glass.dart';
import '../domain/announcement.dart';
import '../domain/announcement_comment.dart';
import 'widgets/comment_bubble.dart';

Future<void> showCommentSheet(
  BuildContext context,
  Announcement announcement,
) => showModalBottomSheet<void>(
  context: context,
  isScrollControlled: true,
  useSafeArea: true,
  backgroundColor: AppColors.surface.withValues(alpha: 0.55),
  barrierColor: Colors.black38,
  clipBehavior: Clip.antiAlias,
  constraints: const BoxConstraints(maxWidth: 640),
  sheetAnimationStyle: MediaQuery.disableAnimationsOf(context)
      ? AnimationStyle.noAnimation
      : null,
  shape: const RoundedRectangleBorder(
    borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
  ),
  builder: (_) => GlassBlur(child: CommentSheet(announcement: announcement)),
);

/// Obrolan di bawah pengumuman. Komentar terbaru ada di dekat kotak tulis.
class CommentSheet extends StatefulWidget {
  const CommentSheet({required this.announcement, super.key});

  final Announcement announcement;

  @override
  State<CommentSheet> createState() => _CommentSheetState();
}

class _CommentSheetState extends State<CommentSheet> {
  final _input = TextEditingController();
  final _scroll = ScrollController();

  /// Kosong sampai halaman pertama termuat.
  CommentPage? _page;
  int? _newId;
  String? _error;
  bool _isBusy = false;
  bool _isSending = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _load());
  }

  @override
  void dispose() {
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _run(Future<void> Function(AppState state) action) async {
    if (_isBusy) return;
    setState(() {
      _isBusy = true;
      _error = null;
    });
    try {
      await action(AppStateScope.read(context));
    } on ApiException catch (error) {
      _error = error.message;
    }
    if (mounted) setState(() => _isBusy = _isSending = false);
  }

  Future<void> _load() => _run((state) async {
    _page = await state.comments(widget.announcement);
  });

  Future<void> _loadOlder() => _run((state) async {
    final page = _page!;
    _page = page.followedBy(
      await state.comments(widget.announcement, before: page.comments.last.id),
    );
  });

  Future<void> _send() async {
    final body = _input.text.trim();
    if (body.isEmpty || _isBusy) return;
    _isSending = true;
    await _run((state) async {
      final latest = await state.addComment(widget.announcement, body);
      _page = latest.continuedBy(_page ?? const CommentPage());
      _newId = latest.comments.firstOrNull?.id;
      if (!mounted) return;
      _input.clear();
      HapticFeedback.lightImpact();
      if (_scroll.hasClients) _scroll.jumpTo(0);
    });
  }

  Future<void> _delete(AnnouncementComment comment) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Hapus komentar ini?'),
        content: const Text('Komentar yang dihapus tidak bisa dikembalikan.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Batal'),
          ),
          TextButton(
            onPressed: () => Navigator.of(context).pop(true),
            style: TextButton.styleFrom(foregroundColor: AppColors.danger),
            child: const Text('Hapus'),
          ),
        ],
      ),
    );
    if (confirmed != true || !mounted) return;
    await _run((state) async {
      final latest = await state.deleteComment(widget.announcement, comment);
      _page = latest.continuedBy(_page!);
    });
  }

  @override
  Widget build(BuildContext context) {
    final height = MediaQuery.sizeOf(context).height;
    final keyboard = MediaQuery.viewInsetsOf(context).bottom;
    return Padding(
      padding: EdgeInsets.only(bottom: keyboard),
      child: SizedBox(
        height: height * 0.86 - (keyboard > 0 ? keyboard * 0.75 : 0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _header(context),
            Expanded(child: _body()),
            if (_error case final error? when _page != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(24, 6, 24, 0),
                child: Semantics(
                  liveRegion: true,
                  child: Text(
                    error,
                    style: AppText.caption.copyWith(color: AppColors.danger),
                  ),
                ),
              ),
            _composer(context, keyboard > 0),
          ],
        ),
      ),
    );
  }

  Widget _header(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(24, 14, 12, 8),
    child: Row(
      children: [
        Expanded(
          child: Semantics(
            header: true,
            child: Text(switch (_page?.total) {
              null || 0 => 'Komentar',
              final total => '$total komentar',
            }, style: AppText.title.copyWith(fontSize: 22)),
          ),
        ),
        IconButton(
          tooltip: 'Tutup komentar',
          onPressed: () => Navigator.of(context).pop(),
          icon: const Icon(Icons.close_rounded),
        ),
      ],
    ),
  );

  Widget _body() {
    final page = _page;
    if (page == null) {
      return Center(
        child: _error == null
            ? const CircularProgressIndicator(semanticsLabel: 'Memuat komentar')
            : _Notice(
                icon: Icons.cloud_off_rounded,
                title: 'Komentar belum termuat',
                message: _error!,
                action: TextButton(
                  onPressed: _load,
                  child: const Text('Coba lagi'),
                ),
              ),
      );
    }
    final comments = page.comments;
    if (comments.isEmpty) {
      return const Center(
        child: _Notice(
          icon: Icons.chat_bubble_outline_rounded,
          title: 'Belum ada komentar',
          message: 'Jadi yang pertama menanggapi pengumuman ini.',
        ),
      );
    }
    final now = AppStateScope.of(context).now;
    return Align(
      alignment: Alignment.topCenter,
      child: ListView.builder(
        controller: _scroll,
        reverse: true,
        shrinkWrap: true,
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
        itemCount: comments.length + (page.hasMore ? 1 : 0),
        itemBuilder: (_, index) {
          if (index == comments.length) {
            return TextButton(
              onPressed: _isBusy ? null : _loadOlder,
              child: const Text('Lihat komentar sebelumnya'),
            );
          }
          final comment = comments[index];
          return CommentBubble(
            key: ValueKey(comment.id),
            comment: comment,
            now: now,
            isNew: comment.id == _newId,
            onDelete: comment.isMine ? () => _delete(comment) : null,
          );
        },
      ),
    );
  }

  Widget _composer(BuildContext context, bool hasKeyboard) => Padding(
    padding: EdgeInsets.fromLTRB(
      16,
      10,
      16,
      hasKeyboard ? 10 : 16 + MediaQuery.paddingOf(context).bottom,
    ),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      spacing: 10,
      children: [
        Expanded(
          child: TextField(
            controller: _input,
            minLines: 1,
            maxLines: 4,
            textCapitalization: TextCapitalization.sentences,
            inputFormatters: [LengthLimitingTextInputFormatter(500)],
            style: const TextStyle(fontSize: 16, height: 1.4),
            decoration: InputDecoration(
              hintText: 'Tulis komentar',
              hintStyle: const TextStyle(color: AppColors.muted),
              filled: true,
              fillColor: AppColors.field,
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 18,
                vertical: 14,
              ),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(24),
                borderSide: BorderSide.none,
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(24),
                borderSide: const BorderSide(color: AppColors.accent, width: 2),
              ),
            ),
          ),
        ),
        ValueListenableBuilder(
          valueListenable: _input,
          builder: (_, value, _) => IconButton.filled(
            tooltip: 'Kirim komentar',
            onPressed: value.text.trim().isEmpty || _isBusy || _page == null
                ? null
                : _send,
            style: IconButton.styleFrom(
              backgroundColor: AppColors.accent,
              foregroundColor: AppColors.ink,
              minimumSize: const Size.square(50),
            ),
            icon: _isSending
                ? const SizedBox.square(
                    dimension: 22,
                    child: CircularProgressIndicator(
                      strokeWidth: 3,
                      semanticsLabel: 'Mengirim',
                    ),
                  )
                : const Icon(Icons.send_rounded),
          ),
        ),
      ],
    ),
  );
}

class _Notice extends StatelessWidget {
  const _Notice({
    required this.icon,
    required this.title,
    required this.message,
    this.action,
  });

  final IconData icon;
  final String title;
  final String message;
  final Widget? action;

  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    padding: const EdgeInsets.all(24),
    child: Column(
      spacing: 6,
      children: [
        Icon(icon, size: 44, color: AppColors.accent),
        Text(title, textAlign: TextAlign.center, style: AppText.section),
        Text(
          message,
          textAlign: TextAlign.center,
          style: AppText.caption.copyWith(fontSize: 14),
        ),
        ?action,
      ],
    ),
  );
}
