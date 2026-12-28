import 'package:flutter/material.dart';

import '../../app/app_state.dart';
import '../../services/api_client.dart';
import 'message.dart';

/// Memuat data terbaru saat halaman ditarik ke bawah.
Future<void> refreshPage(BuildContext context) async {
  try {
    await AppStateScope.read(context).refresh();
  } on ApiException catch (error) {
    if (context.mounted) showApiError(context, error);
  }
}
