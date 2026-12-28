import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/message.dart';
import '../../announcement/presentation/widgets/comment_bubble.dart';
import '../domain/ticket.dart';
import 'ticket_page.dart';

class TicketDetailPage extends StatelessWidget {
  const TicketDetailPage({required this.id, super.key});

  final int id;

  @override
  Widget build(BuildContext context) {
    final now = AppStateScope.of(context).now;
    return LoadedPage<Ticket>(
      title: 'Percakapan',
      load: (state) => state.ask((services) => services.ticket(id)),
      bottomBuilder: (ticket, update) => ticket.status == TicketStatus.closed
          ? null
          : _Composer(id: id, onSent: update),
      builder: (ticket, _) => [
        AppTile(
          title: ticket.subject,
          subtitle: ticket.category.label,
          trailing: ticketTag(ticket.status),
        ),
        const SizedBox(height: 4),
        for (final message in ticket.messages)
          CommentBubble(
            key: ValueKey(message.id),
            comment: message,
            now: now,
            fill: AppColors.surface,
          ),
        if (ticket.status == TicketStatus.closed)
          const AppTile(
            title: 'Tiket ini sudah selesai',
            subtitle: 'Buat tiket baru kalau ada pertanyaan lain.',
          ),
      ],
    );
  }
}

class _Composer extends StatefulWidget {
  const _Composer({required this.id, required this.onSent});

  final int id;
  final ValueChanged<Ticket> onSent;

  @override
  State<_Composer> createState() => _ComposerState();
}

class _ComposerState extends State<_Composer> {
  final _input = TextEditingController();
  bool _isSending = false;

  @override
  void dispose() {
    _input.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final body = _input.text.trim();
    if (body.isEmpty || _isSending) return;
    final state = AppStateScope.read(context);
    setState(() => _isSending = true);
    try {
      final ticket = await state.ask(
        (services) => services.replyTicket(widget.id, body),
      );
      _input.clear();
      widget.onSent(ticket);
    } on ApiException catch (error) {
      if (mounted) showApiError(context, error);
    }
    if (mounted) setState(() => _isSending = false);
  }

  @override
  Widget build(BuildContext context) {
    OutlineInputBorder border(Color color) => OutlineInputBorder(
      borderRadius: BorderRadius.circular(24),
      borderSide: BorderSide(color: color, width: 2),
    );
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      spacing: 10,
      children: [
        Expanded(
          child: TextField(
            controller: _input,
            minLines: 1,
            maxLines: 4,
            maxLength: 2000,
            textCapitalization: TextCapitalization.sentences,
            style: const TextStyle(fontSize: 16, height: 1.4),
            decoration: InputDecoration(
              hintText: 'Tulis balasan',
              hintStyle: const TextStyle(color: AppColors.muted),
              counterText: '',
              filled: true,
              fillColor: AppColors.surface,
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 18,
                vertical: 14,
              ),
              enabledBorder: border(AppColors.surface),
              focusedBorder: border(AppColors.accent),
            ),
          ),
        ),
        IconButton.filled(
          tooltip: 'Kirim balasan',
          onPressed: _isSending ? null : _send,
          style: IconButton.styleFrom(
            backgroundColor: AppColors.accent,
            foregroundColor: AppColors.ink,
            minimumSize: const Size.square(52),
          ),
          icon: const Icon(Icons.send_rounded),
        ),
      ],
    );
  }
}
