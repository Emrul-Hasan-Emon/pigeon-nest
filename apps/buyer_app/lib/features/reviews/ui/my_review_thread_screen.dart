import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/format/date_format.dart';
import '../data/review_api.dart';
import '../data/review_models.dart';

typedef _ThreadKey = ({int reviewId, int? parentId});

final _threadProvider = FutureProvider.autoDispose.family<CursorPage<ReviewReply>, _ThreadKey>(
  (ref, k) => ref.watch(reviewApiProvider).thread(k.reviewId, parentId: k.parentId),
);

/// The buyer's own review and its reply thread. Only the reviewer may reply
/// here (the server enforces it) — any reply with `authorType == 'user'` in
/// this thread is the buyer's own, since no one else is allowed to post one.
class MyReviewThreadScreen extends ConsumerStatefulWidget {
  const MyReviewThreadScreen({super.key, required this.review});
  final MyReview review;

  @override
  ConsumerState<MyReviewThreadScreen> createState() => _MyReviewThreadScreenState();
}

class _MyReviewThreadScreenState extends ConsumerState<MyReviewThreadScreen> {
  MyReview get r => widget.review;
  final _open = <int>{};

  void _say(String t) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(t)));

  Future<void> _run(Future<void> Function() action, {String? done}) async {
    try {
      await action();
      ref.invalidate(_threadProvider);
      if (done != null && mounted) _say(done);
    } on ApiException catch (e) {
      if (mounted) _say(e.message);
    }
  }

  Future<String?> _askText(String title, {String? initial}) => showDialog<String>(
        context: context,
        builder: (dialogContext) {
          final controller = TextEditingController(text: initial);
          return AlertDialog(
            title: Text(title),
            content: TextField(controller: controller, maxLines: 4, autofocus: true),
            actions: [
              TextButton(onPressed: () => Navigator.pop(dialogContext), child: const Text('Cancel')),
              FilledButton(onPressed: () => Navigator.pop(dialogContext, controller.text), child: const Text('Save')),
            ],
          );
        },
      );

  Future<(String, String?)?> _askReport() => showDialog<(String, String?)>(
        context: context,
        builder: (dialogContext) {
          String reason = 'spam';
          final note = TextEditingController();
          return StatefulBuilder(
            builder: (context, setState) => AlertDialog(
              title: const Text('Report'),
              content: Column(mainAxisSize: MainAxisSize.min, children: [
                DropdownButton<String>(
                  value: reason,
                  isExpanded: true,
                  items: const [
                    DropdownMenuItem(value: 'spam', child: Text('Spam')),
                    DropdownMenuItem(value: 'abusive', child: Text('Abusive')),
                    DropdownMenuItem(value: 'fake', child: Text('Fake')),
                    DropdownMenuItem(value: 'irrelevant', child: Text('Irrelevant')),
                    DropdownMenuItem(value: 'other', child: Text('Other')),
                  ],
                  onChanged: (v) => setState(() => reason = v!),
                ),
                TextField(controller: note, decoration: const InputDecoration(hintText: 'Note (optional)')),
              ]),
              actions: [
                TextButton(onPressed: () => Navigator.pop(dialogContext), child: const Text('Cancel')),
                FilledButton(onPressed: () => Navigator.pop(dialogContext, (reason, note.text.isEmpty ? null : note.text)), child: const Text('Report')),
              ],
            ),
          );
        },
      );

  Future<void> _reply({int? parentId}) async {
    final text = await _askText('Reply');
    if (text != null && text.trim().isNotEmpty) await _run(() => ref.read(reviewApiProvider).reply(r.id, text.trim(), parentId: parentId));
  }

  Future<void> _report(Future<void> Function(String, String?) send) async {
    final result = await _askReport();
    if (result != null) await _run(() => send(result.$1, result.$2), done: 'Reported. A moderator will look at it.');
  }

  Widget _replies(int? parentId, int depth) {
    final data = ref.watch(_threadProvider((reviewId: r.id, parentId: parentId)));
    return data.when(
      loading: () => const Padding(padding: EdgeInsets.all(AppSpacing.s), child: Center(child: CircularProgressIndicator(strokeWidth: 2))),
      error: (e, _) => Text(ApiException.from(e).message, style: const TextStyle(color: AppTheme.danger)),
      data: (page) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        for (final p in page.results)
          Padding(
            padding: EdgeInsets.only(left: depth == 0 ? 0 : AppSpacing.m, top: AppSpacing.s),
            child: Container(
              padding: const EdgeInsets.all(AppSpacing.s),
              decoration: BoxDecoration(color: p.authorType == 'user' ? AppTheme.teal.withValues(alpha: 0.08) : Colors.white, border: Border.all(color: AppTheme.slate.withValues(alpha: 0.2)), borderRadius: BorderRadius.circular(10)),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('${p.authorName}${p.authorType == 'user' ? ' (you)' : p.authorType == 'admin' ? ' (marketplace)' : ''} · ${formatDate(p.createdAt)}', style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
                Text(p.body ?? 'Removed'),
                Wrap(spacing: AppSpacing.s, children: [
                  TextButton(onPressed: () => _reply(parentId: p.id), child: const Text('Reply')),
                  if (p.authorType == 'user')
                    TextButton(
                      onPressed: () async {
                        final text = await _askText('Change your reply', initial: p.body);
                        if (text != null && text.trim().isNotEmpty) await _run(() => ref.read(reviewApiProvider).updateReply(p.id, text.trim()));
                      },
                      child: const Text('Edit'),
                    ),
                  if (p.authorType == 'user')
                    TextButton(
                      onPressed: () => _run(() => ref.read(reviewApiProvider).removeReply(p.id), done: 'Deleted.'),
                      child: const Text('Delete'),
                    ),
                  if (p.authorType != 'user') TextButton(onPressed: () => _report((reason, note) => ref.read(reviewApiProvider).reportReply(p.id, reason: reason, note: note)), child: const Text('Report')),
                  TextButton(onPressed: () => setState(() => _open.contains(p.id) ? _open.remove(p.id) : _open.add(p.id)), child: Text(_open.contains(p.id) ? 'Hide replies' : 'Show replies')),
                ]),
                if (_open.contains(p.id)) _replies(p.id, depth + 1),
              ]),
            ),
          ),
      ]),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Your review')),
        body: ListView(padding: const EdgeInsets.all(AppSpacing.m), children: [
          Row(children: List.generate(5, (i) => Icon(i < r.rating ? Icons.star : Icons.star_border, size: 16, color: AppTheme.brass))),
          Text(r.productName ?? 'Product removed', style: const TextStyle(color: AppTheme.slate, fontSize: 13)),
          if (r.title != null) Padding(padding: const EdgeInsets.only(top: 4), child: Text(r.title!, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16))),
          if (r.comment != null) Padding(padding: const EdgeInsets.only(top: 2), child: Text(r.comment!)),
          const SizedBox(height: AppSpacing.m),
          FilledButton(onPressed: () => _reply(), child: const Text('Reply')),
          const SizedBox(height: AppSpacing.m),
          const Text('Replies', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 18)),
          _replies(null, 0),
        ]),
      );
}
