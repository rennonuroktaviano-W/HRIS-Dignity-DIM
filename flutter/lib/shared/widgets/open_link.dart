import 'package:flutter/widgets.dart';
import 'package:url_launcher/url_launcher.dart';

import 'message.dart';

/// Membuka tautan di aplikasi lain, misalnya browser, telepon, atau email.
Future<void> openLink(BuildContext context, Uri link) async {
  var isOpen = false;
  try {
    isOpen = await launchUrl(link, mode: LaunchMode.externalApplication);
  } on Exception {
    // Tidak ada aplikasi yang bisa membukanya.
  }
  if (!isOpen && context.mounted) {
    showMessage(context, 'Tidak ada aplikasi untuk membukanya.');
  }
}
