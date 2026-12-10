import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../shared/format/date_format.dart';
import '../../../shared/format/money.dart';
import '../../../shared/format/text.dart';
import '../data/order_models.dart';

Widget _proofLinks(BuildContext context, List<ProofFile> files) => Wrap(
      spacing: AppSpacing.s,
      children: [
        for (final f in files)
          ActionChip(
            label: Text(f.isImage ? 'View proof' : f.name, style: const TextStyle(fontSize: 12)),
            onPressed: () => f.isImage
                ? showDialog<void>(context: context, builder: (_) => Dialog(child: InteractiveViewer(child: Image.network(f.url))))
                : ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(f.url))),
          ),
      ],
    );

/// "Payment": how the order is paid, each payment (received, due or reversed, with its reference and proof), and how it moved.
class OrderPaymentSection extends StatelessWidget {
  const OrderPaymentSection({super.key, required this.order});
  final OrderDetail order;

  @override
  Widget build(BuildContext context) {
    if (order.payments.isEmpty && order.paymentHistory.length < 2) return const SizedBox.shrink();
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const SizedBox(height: AppSpacing.l),
      Text('Payment', style: Theme.of(context).textTheme.titleMedium),
      const SizedBox(height: AppSpacing.xs),
      Text('${order.gatewayName ?? 'Payment'} · ${statusLabel(order.paymentStatus)}', style: const TextStyle(color: AppTheme.slate)),
      for (final p in order.payments)
        Padding(
          padding: const EdgeInsets.only(top: AppSpacing.s),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            if (p.reversed)
              Text('${formatUsd(p.amount)} payment was reversed on ${formatDateTime(p.reversalAt!)}${p.reversalReason != null ? ': ${p.reversalReason}' : ''}', style: const TextStyle(color: AppTheme.danger))
            else
              Text('${p.status == 'due' ? '${formatUsd(p.amount)} due' : '${formatUsd(p.amount)} received'}${p.paidAt != null ? ' on ${formatDateTime(p.paidAt!)}' : ''}'),
            if (p.transactionId != null) Text('Reference ${p.transactionId}', style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
            if (p.description != null) Text(p.description!, style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
            if (p.attachments.isNotEmpty) _proofLinks(context, p.attachments),
          ]),
        ),
      if (order.paymentHistory.length > 1) ...[
        const Divider(height: AppSpacing.l),
        for (final h in order.paymentHistory)
          Padding(
            padding: const EdgeInsets.only(bottom: AppSpacing.xs),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('${statusLabel(h.status)}${h.amount > 0 ? ' · ${formatUsd(h.amount)} received' : ''}${h.amount < 0 ? ' · ${formatUsd(-h.amount)} reversed' : ''}', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
              Text('${h.by ?? 'System'} · ${formatDateTime(h.createdAt)}', style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
            ]),
          ),
      ],
    ]);
  }
}

String _refundWord(String s) => switch (s) {
      'needs_to_refund' => 'Needs to be refunded',
      'processing' => 'Being refunded',
      'refunded' => 'Refunded',
      'voided' => 'No longer needed',
      _ => statusLabel(s),
    };

/// "Your refund": where the money for a cancelled order stands, with every step and the proof.
class OrderRefundSection extends StatelessWidget {
  const OrderRefundSection({super.key, required this.order});
  final OrderDetail order;

  @override
  Widget build(BuildContext context) {
    if (order.refunds.isEmpty) return const SizedBox.shrink();
    final status = order.refundStatus;
    final text = switch (status) {
      'refunded' => 'The money was sent back to you. Look at the proof below. If you have not received it, contact the seller or the marketplace and an admin will check.',
      'processing' => 'The seller is sending your money back.',
      _ => 'This order was cancelled, so the money you paid goes back to you. The seller will send it and show proof here.',
    };
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const SizedBox(height: AppSpacing.l),
      Row(children: [
        Text('Your refund', style: Theme.of(context).textTheme.titleMedium),
        if (status != null) ...[const SizedBox(width: AppSpacing.s), _Badge(_refundWord(status), status)],
      ]),
      const SizedBox(height: AppSpacing.xs),
      Text(text, style: const TextStyle(color: AppTheme.slate)),
      for (final r in order.refunds)
        Container(
          margin: const EdgeInsets.only(top: AppSpacing.s),
          padding: const EdgeInsets.all(AppSpacing.m),
          decoration: BoxDecoration(border: Border.all(color: AppTheme.line), borderRadius: BorderRadius.circular(8)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [Text('Refund #${r.id}', style: const TextStyle(fontWeight: FontWeight.w600)), const SizedBox(width: AppSpacing.s), _Badge(_refundWord(r.status), r.status)]),
            const SizedBox(height: 2),
            Text('To refund: ${formatUsd(r.expectedAmount)}${r.status == 'refunded' && r.amount != null ? ' · Sent back: ${formatUsd(r.amount!)}${r.refundedAt != null ? ' on ${formatDateTime(r.refundedAt!)}' : ''}${r.refundedBy != null ? ' by ${r.refundedBy}' : ''}' : ''}'),
            if (r.transactionId != null) Text('Transaction ${r.transactionId}', style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
            if (r.proof.isNotEmpty) _proofLinks(context, r.proof),
            for (final h in r.history)
              Padding(
                padding: const EdgeInsets.only(top: AppSpacing.xs),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('${_refundWord(h.status)}${h.amount != null ? ' · ${formatUsd(h.amount!)}' : ''}', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                  Text('${h.by ?? 'System'} · ${formatDateTime(h.createdAt)}', style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
                  if (h.note != null) Text(h.note!, style: const TextStyle(fontSize: 12)),
                ]),
              ),
          ]),
        ),
    ]);
  }
}

class _Badge extends StatelessWidget {
  const _Badge(this.label, this.status);
  final String label, status;

  @override
  Widget build(BuildContext context) {
    final color = switch (status) { 'refunded' => AppTheme.success, 'processing' => AppTheme.teal, 'needs_to_refund' => AppTheme.warning, _ => AppTheme.slate };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(color: color.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(99)),
      child: Text(label, style: TextStyle(color: color, fontSize: 12, fontWeight: FontWeight.w600)),
    );
  }
}
