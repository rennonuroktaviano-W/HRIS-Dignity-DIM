import 'package:flutter/widgets.dart';

import '../../app/app_state.dart';
import '../../services/api_client.dart';
import 'message.dart';

/// Mengirim formulir, lalu menutup halamannya dengan jawaban server.
mixin FormSubmit<W extends StatefulWidget> on State<W> {
  bool isSending = false;

  Future<void> submit<T>(Future<T> Function(AppState state) action) async {
    if (isSending) return;
    FocusScope.of(context).unfocus();
    setState(() => isSending = true);
    try {
      final result = await action(AppStateScope.read(context));
      if (mounted) Navigator.of(context).pop(result);
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() => isSending = false);
      showApiError(context, error);
    }
  }
}
