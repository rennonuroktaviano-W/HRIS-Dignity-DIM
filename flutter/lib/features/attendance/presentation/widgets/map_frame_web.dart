import 'dart:js_interop';

import 'package:flutter/widgets.dart';
import 'package:web/web.dart' as web;

/// Halaman peta di browser.
class MapFrame extends StatelessWidget {
  const MapFrame({required this.url, required this.onLoaded, super.key});

  final Uri url;
  final VoidCallback onLoaded;

  @override
  Widget build(BuildContext context) => HtmlElementView.fromTagName(
    tagName: 'iframe',
    onElementCreated: (element) {
      final frame = element as web.HTMLIFrameElement;
      frame.addEventListener('load', ((web.Event _) => onLoaded()).toJS);
      frame
        ..title = 'Peta kantor'
        ..tabIndex = -1
        ..src = '$url';
      // Sentuhan tetap diterima aplikasi, misalnya untuk menggulir halaman.
      frame.style
        ..border = '0'
        ..width = '100%'
        ..height = '100%'
        ..pointerEvents = 'none';
    },
  );
}
