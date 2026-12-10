import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/theme/app_theme.dart';
import 'error_view.dart';

/// One row in a search picker.
class PickItem {
  const PickItem(this.id, this.label, {this.hint, this.depth = 0, this.title, this.match = true});
  final int id;

  /// What the field shows once this item is picked.
  final String label;
  final String? hint;

  /// For a tree: how deep the row sits (0 = top). Shown indented.
  final int depth;

  /// What the list row shows when it differs from [label] (a tree row shows only its own name).
  final String? title;

  /// False for a parent that is shown only to keep the tree readable. It is greyed but can still be picked.
  final bool match;
}

class PickPage {
  const PickPage(this.items, this.nextCursor);
  final List<PickItem> items;
  final int? nextCursor;
}

typedef PickFetcher = Future<PickPage> Function(String search, int? cursor);

/// A bottom sheet for picking one item from a long list: a search box, 10 items, and "Load more".
/// Answers with the picked item. With [clearLabel] the first row is a "no choice" row, which answers
/// an item with id 0.
Future<PickItem?> showSearchPicker(
  BuildContext context, {
  required String title,
  required String searchHint,
  required PickFetcher fetch,
  String? clearLabel,
}) async {
  final picked = await showModalBottomSheet<PickItem>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    builder: (_) => _PickSheet(title: title, searchHint: searchHint, fetch: fetch, clearLabel: clearLabel),
  );
  FocusManager.instance.primaryFocus?.unfocus();
  return picked;
}

class _PickSheet extends StatefulWidget {
  const _PickSheet({required this.title, required this.searchHint, required this.fetch, this.clearLabel});
  final String title, searchHint;
  final PickFetcher fetch;
  final String? clearLabel;

  @override
  State<_PickSheet> createState() => _PickSheetState();
}

class _PickSheetState extends State<_PickSheet> {
  final _items = <PickItem>[];
  int? _next;
  String _search = '';
  bool _loading = false;
  String? _error;
  Timer? _debounce;
  int _request = 0;

  @override
  void initState() {
    super.initState();
    _load(reset: true);
  }

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  Future<void> _load({required bool reset}) async {
    final mine = ++_request;
    setState(() {
      _loading = true;
      _error = null;
      if (reset) {
        _items.clear();
        _next = null;
      }
    });
    try {
      final page = await widget.fetch(_search.trim(), reset ? null : _next);
      if (!mounted || mine != _request) return;
      setState(() {
        _items.addAll(page.items);
        _next = page.nextCursor;
      });
    } catch (e) {
      if (mounted && mine == _request) setState(() => _error = e.toString());
    } finally {
      if (mounted && mine == _request) setState(() => _loading = false);
    }
  }

  void _onSearch(String v) {
    _search = v;
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 350), () => _load(reset: true));
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: SizedBox(
        height: MediaQuery.of(context).size.height * 0.75,
        child: Column(children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(AppSpacing.m, AppSpacing.m, AppSpacing.m, AppSpacing.s),
            child: TextField(autofocus: true, decoration: InputDecoration(hintText: widget.searchHint, prefixIcon: const Icon(Icons.search)), onChanged: _onSearch),
          ),
          Expanded(
            child: ListView(children: [
              if (widget.clearLabel != null && _search.trim().isEmpty) ListTile(title: Text(widget.clearLabel!, style: const TextStyle(color: AppTheme.neutral)), onTap: () => Navigator.pop(context, const PickItem(0, ''))),
              for (final i in _items)
                ListTile(
                  contentPadding: EdgeInsets.only(left: AppSpacing.m + i.depth * AppSpacing.m, right: AppSpacing.m),
                  title: Text('${i.depth > 0 ? '↳ ' : ''}${i.title ?? i.label}', style: i.match ? null : const TextStyle(color: AppTheme.neutral)),
                  subtitle: i.hint == null ? null : Text(i.hint!),
                  onTap: () => Navigator.pop(context, i),
                ),
              if (_error != null) ErrorView(message: _error!, onRetry: () => _load(reset: _items.isEmpty)),
              if (_loading) const Padding(padding: EdgeInsets.all(AppSpacing.m), child: Center(child: CircularProgressIndicator())),
              if (!_loading && _error == null && _items.isEmpty) const Padding(padding: EdgeInsets.all(AppSpacing.l), child: Center(child: Text('Nothing found.'))),
              if (!_loading && _next != null) Padding(padding: const EdgeInsets.all(AppSpacing.s), child: TextButton(onPressed: () => _load(reset: false), child: const Text('Load more'))),
            ]),
          ),
        ]),
      ),
    );
  }
}
