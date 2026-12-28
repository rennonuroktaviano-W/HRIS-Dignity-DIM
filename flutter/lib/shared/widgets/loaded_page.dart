import 'package:flutter/material.dart';

import '../../app/app_state.dart';
import '../../services/api_client.dart';
import 'app_button.dart';
import 'app_page.dart';
import 'message.dart';

/// Halaman yang mengambil datanya sendiri saat dibuka dan ditarik ke bawah.
class LoadedPage<T extends Object> extends StatefulWidget {
  const LoadedPage({
    required this.title,
    required this.load,
    required this.builder,
    this.subtitle,
    this.bottomBuilder,
    super.key,
  });

  final String title;
  final String? subtitle;
  final Future<T> Function(AppState state) load;

  /// Isi halaman. `update` mengganti datanya tanpa memuat ulang.
  final List<Widget> Function(T data, ValueChanged<T> update) builder;
  final Widget? Function(T data, ValueChanged<T> update)? bottomBuilder;

  @override
  State<LoadedPage<T>> createState() => _LoadedPageState<T>();
}

class _LoadedPageState<T extends Object> extends State<LoadedPage<T>> {
  /// Kosong selama belum termuat.
  T? _data;
  bool _failed = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _load());
  }

  Future<void> _load() async {
    if (!mounted) return;
    if (_failed) setState(() => _failed = false);
    try {
      _update(await widget.load(AppStateScope.read(context)));
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() => _failed = true);
      showApiError(context, error);
    }
  }

  void _update(T data) {
    if (mounted) setState(() => _data = data);
  }

  @override
  Widget build(BuildContext context) {
    final data = _data;
    return AppPage(
      title: widget.title,
      subtitle: widget.subtitle,
      showBack: true,
      onRefresh: _load,
      spacing: 12,
      bottom: data == null ? null : widget.bottomBuilder?.call(data, _update),
      children: switch (data) {
        final data? => widget.builder(data, _update),
        null when _failed => [AppButton(label: 'Coba lagi', onPressed: _load)],
        null => const [
          Padding(
            padding: EdgeInsets.all(40),
            child: Center(
              child: CircularProgressIndicator(semanticsLabel: 'Memuat data'),
            ),
          ),
        ],
      },
    );
  }
}
