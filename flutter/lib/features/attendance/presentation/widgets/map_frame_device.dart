import 'dart:async';
import 'dart:convert';

import 'package:flutter/widgets.dart';
import 'package:webview_flutter/webview_flutter.dart';

/// Halaman peta di aplikasi Android.
class MapFrame extends StatefulWidget {
  const MapFrame({required this.url, required this.onLoaded, super.key});

  final Uri url;

  /// Tidak dipanggil kalau petanya gagal dimuat.
  final VoidCallback onLoaded;

  @override
  State<MapFrame> createState() => _MapFrameState();
}

class _MapFrameState extends State<MapFrame> {
  WebViewController? _controller;
  bool _failed = false;

  @override
  void initState() {
    super.initState();
    // Kosong di perangkat tanpa WebView, termasuk saat tes berjalan.
    if (WebViewPlatform.instance == null) return;
    final controller = WebViewController();
    _controller = controller;
    unawaited(_load(controller));
  }

  Future<void> _load(WebViewController controller) async {
    await controller.setJavaScriptMode(JavaScriptMode.unrestricted);
    await controller.setNavigationDelegate(
      NavigationDelegate(
        onWebResourceError: (_) => _failed = true,
        onPageFinished: (_) {
          if (mounted && !_failed) widget.onLoaded();
        },
      ),
    );
    // Google hanya mengizinkan peta ini di dalam iframe.
    final source = const HtmlEscape().convert('${widget.url}');
    await controller.loadHtmlString('''
<!DOCTYPE html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>html, body, iframe { width: 100%; height: 100%; margin: 0; border: 0; display: block; overflow: hidden }</style>
<iframe src="$source"></iframe>
''');
  }

  @override
  Widget build(BuildContext context) => switch (_controller) {
    final controller? => WebViewWidget(controller: controller),
    null => const SizedBox.expand(),
  };
}
