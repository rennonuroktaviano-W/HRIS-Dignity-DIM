import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../domain/ticket.dart';
import 'ticket_detail_page.dart';
import 'ticket_form_page.dart';

class TicketPage extends StatefulWidget {
  const TicketPage({super.key});

  @override
  State<TicketPage> createState() => _TicketPageState();
}

class _TicketPageState extends State<TicketPage> {
  Future<void> _open(int id, ValueChanged<List<Ticket>> update) async {
    final state = AppStateScope.read(context);
    await Navigator.of(context)
        .push(AppRoutes.slide<void>(TicketDetailPage(id: id)));
    // Statusnya bisa berubah selama percakapan dibuka.
    try {
      update(await state.ask((services) => services.tickets()));
    } on ApiException {
      // Daftar terakhir tetap ditampilkan.
    }
  }

  Future<void> _create(ValueChanged<List<Ticket>> update) async {
    final ticket = await Navigator.of(context)
        .push(AppRoutes.slide<Ticket>(const TicketFormPage()));
    if (ticket != null && mounted) await _open(ticket.id, update);
  }

  @override
  Widget build(BuildContext context) => LoadedPage<List<Ticket>>(
    title: 'Tiket HR',
    subtitle: 'Tanya atau sampaikan keluhan ke HR',
    load: (state) => state.ask((services) => services.tickets()),
    bottomBuilder: (_, update) => AppButton(
      label: 'Buat tiket',
      icon: Icons.add_rounded,
      onPressed: () => _create(update),
    ),
    builder: (tickets, update) => [
      if (tickets.isEmpty)
        const AppTile(
          title: 'Belum ada tiket',
          subtitle: 'Buat tiket kalau ada yang mau ditanyakan ke HR.',
        ),
      for (final ticket in tickets)
        AppTile(
          icon: ticketIcon(ticket.category),
          title: ticket.subject,
          subtitle:
              '${ticket.category.label}, ${formatShortDate(ticket.updatedAt)}',
          trailing: ticketTag(ticket.status),
          onTap: () => _open(ticket.id, update),
        ),
    ],
  );
}

StatusTag ticketTag(TicketStatus status) => switch (status) {
  TicketStatus.open => StatusTag.warning(status.label),
  TicketStatus.answered => StatusTag.success(status.label),
  TicketStatus.closed => StatusTag.neutral(status.label),
};

IconData ticketIcon(TicketCategory category) => switch (category) {
  TicketCategory.payroll => Icons.receipt_long_outlined,
  TicketCategory.attendance => Icons.schedule_rounded,
  TicketCategory.benefit => Icons.redeem_rounded,
  TicketCategory.document => Icons.description_outlined,
  TicketCategory.complaint => Icons.sentiment_dissatisfied_rounded,
  TicketCategory.other => Icons.confirmation_number_outlined,
};
