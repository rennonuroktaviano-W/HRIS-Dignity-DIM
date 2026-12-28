import 'package:flutter/material.dart';

import '../../services/api_client.dart';

void showMessage(BuildContext context, String message) =>
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));

/// Sesi yang berakhir tidak perlu pesan karena aplikasi kembali ke login.
void showApiError(BuildContext context, ApiException error) {
  if (!error.isSessionEnded) showMessage(context, error.message);
}
