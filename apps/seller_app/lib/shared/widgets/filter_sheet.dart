import 'package:flutter/material.dart';

import '../../core/theme/app_theme.dart';

/// A generic modal-bottom-sheet frame for a filter form: title + "Clear all"
/// header, scrollable body, bottom "Apply filters" button. The caller holds
/// its own "draft" filter state and applies/clears it from the callbacks.
Future<void> showFilterSheet(
  BuildContext context, {
  required String title,
  required WidgetBuilder bodyBuilder,
  required VoidCallback onClear,
  required VoidCallback onApply,
}) =>
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
        child: SizedBox(
          height: MediaQuery.of(ctx).size.height * 0.85,
          child: Column(children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(AppSpacing.m, AppSpacing.m, AppSpacing.m, 0),
              child: Row(children: [
                Expanded(child: Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18))),
                TextButton(
                  onPressed: () {
                    onClear();
                    Navigator.pop(ctx);
                  },
                  child: const Text('Clear all'),
                ),
              ]),
            ),
            Expanded(child: SingleChildScrollView(padding: const EdgeInsets.all(AppSpacing.m), child: Builder(builder: bodyBuilder))),
            SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.m),
                child: FilledButton(
                  onPressed: () {
                    onApply();
                    Navigator.pop(ctx);
                  },
                  style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(48)),
                  child: const Text('Apply filters'),
                ),
              ),
            ),
          ]),
        ),
      ),
    );
