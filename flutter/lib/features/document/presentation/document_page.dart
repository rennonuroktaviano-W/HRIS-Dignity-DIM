import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../services/employee_services.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/hero_card.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/message.dart';
import '../../../shared/widgets/open_link.dart';
import '../../../shared/widgets/pick_file.dart';
import '../domain/employee_document.dart';
import 'document_form_page.dart';

typedef _Update = ValueChanged<List<EmployeeDocument>>;

enum _Action { open, replace, delete }

class DocumentPage extends StatefulWidget {
  const DocumentPage({super.key});

  @override
  State<DocumentPage> createState() => _DocumentPageState();
}

class _DocumentPageState extends State<DocumentPage> {
  /// Jenis yang sedang diunggah atau dihapus.
  DocumentType? _busy;

  Future<void> _run(
    DocumentType type,
    Future<List<EmployeeDocument>> Function(EmployeeServices services) action,
    _Update update,
  ) async {
    setState(() => _busy = type);
    try {
      update(await AppStateScope.read(context).ask(action));
    } on ApiException catch (error) {
      if (mounted) showApiError(context, error);
    } finally {
      if (mounted) setState(() => _busy = null);
    }
  }

  Future<void> _upload(DocumentType type, _Update update) async {
    final bytes = await pickFile(context, allowPdf: true);
    if (bytes == null || !mounted) return;
    await _run(
      type,
      (services) =>
          services.saveDocument(DocumentDraft(type: type, bytes: bytes)),
      update,
    );
  }

  Future<void> _addOther(_Update update) async {
    final documents = await Navigator.of(
      context,
    ).push(AppRoutes.slide<List<EmployeeDocument>>(const DocumentFormPage()));
    if (documents == null || !mounted) return;
    update(documents);
    showMessage(context, 'Dokumen tersimpan.');
  }

  Future<void> _showActions(EmployeeDocument document, _Update update) async {
    final action = await showModalBottomSheet<_Action>(
      context: context,
      showDragHandle: true,
      builder: (context) => _ActionSheet(document),
    );
    if (!mounted) return;
    switch (action) {
      case _Action.open:
        await openLink(context, document.file);
      case _Action.replace:
        await _upload(document.type, update);
      case _Action.delete:
        await _delete(document, update);
      case null:
    }
  }

  Future<void> _delete(EmployeeDocument document, _Update update) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Hapus ${document.name}?'),
        content: const Text(
          'Filenya hilang dan HR tidak bisa membukanya lagi.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Tidak jadi'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Ya, hapus'),
          ),
        ],
      ),
    );
    if (confirmed != true || !mounted) return;
    await _run(
      document.type,
      (services) => services.deleteDocument(document.id),
      update,
    );
  }

  @override
  Widget build(BuildContext context) => LoadedPage<List<EmployeeDocument>>(
    title: 'Dokumen',
    subtitle: 'Hanya kamu dan HR yang bisa membukanya',
    load: (state) => state.ask((services) => services.documents()),
    bottomBuilder: (_, update) => AppButton(
      label: 'Tambah dokumen lain',
      icon: Icons.upload_rounded,
      onPressed: () => _addOther(update),
    ),
    builder: (documents, update) {
      final byType = {
        for (final document in documents) document.type: document,
      };
      final others = [
        for (final document in documents)
          if (document.type == DocumentType.other) document,
      ];
      return [
        _Progress(
          filled: DocumentType.required.where(byType.containsKey).length,
        ),
        for (final type in DocumentType.required)
          if (byType[type] case final document?)
            _tile(document, update)
          else
            AppTile(
              icon: Icons.upload_file_rounded,
              title: type.label,
              subtitle: 'Ketuk untuk mengunggah',
              trailing: _busy == type
                  ? const _Spinner()
                  : const Icon(Icons.add_rounded),
              onTap: _busy == null ? () => _upload(type, update) : null,
            ),
        if (others.isNotEmpty)
          const Padding(
            padding: EdgeInsets.only(top: 14),
            child: Text('Dokumen lain', style: AppText.section),
          ),
        for (final document in others) _tile(document, update),
      ];
    },
  );

  Widget _tile(EmployeeDocument document, _Update update) => AppTile(
    tone: Tone.success,
    icon: document.isPdf ? Icons.picture_as_pdf_rounded : Icons.image_rounded,
    title: document.name,
    subtitle:
        '${document.isPdf ? 'PDF' : 'Foto'} ${formatFileSize(document.size)}, '
        '${formatShortDate(document.addedAt)}',
    trailing: _busy == document.type
        ? const _Spinner()
        : const Icon(Icons.more_vert_rounded),
    onTap: _busy == null ? () => _showActions(document, update) : null,
  );
}

class _Progress extends StatelessWidget {
  const _Progress({required this.filled});

  final int filled;

  @override
  Widget build(BuildContext context) {
    final total = DocumentType.required.length;
    return HeroCard(
      child: Row(
        spacing: 18,
        children: [
          ExcludeSemantics(
            child: Text(
              '$filled/$total',
              style: HeroCard.heading.copyWith(fontSize: 38),
            ),
          ),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: 10,
              children: [
                Text(
                  filled == total
                      ? 'Semua dokumen sudah lengkap'
                      : '$filled dari $total dokumen sudah ada',
                  style: AppText.item.copyWith(color: Colors.white),
                ),
                AppProgress(value: filled / total, isOnDeep: true),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Spinner extends StatelessWidget {
  const _Spinner();

  @override
  Widget build(BuildContext context) => const SizedBox.square(
    dimension: 22,
    child: CircularProgressIndicator(
      strokeWidth: 3,
      semanticsLabel: 'Menyimpan',
    ),
  );
}

class _ActionSheet extends StatelessWidget {
  const _ActionSheet(this.document);

  final EmployeeDocument document;

  @override
  Widget build(BuildContext context) => SafeArea(
    child: Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (final (action, icon, label) in [
            (_Action.open, Icons.open_in_new_rounded, 'Buka'),
            if (document.type != DocumentType.other)
              (_Action.replace, Icons.sync_rounded, 'Ganti file'),
            (_Action.delete, Icons.delete_rounded, 'Hapus'),
          ])
            ListTile(
              leading: Icon(icon),
              title: Text(label),
              onTap: () => Navigator.pop(context, action),
            ),
        ],
      ),
    ),
  );
}
