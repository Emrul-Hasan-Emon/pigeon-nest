import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../../shared/format/date_format.dart';
import '../../../shared/format/money.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/cursor_list.dart';
import '../../../shared/widgets/date_field.dart';
import '../../../shared/widgets/filter_sheet.dart';
import '../../../shared/widgets/status_badge.dart';
import '../../orders/data/order_api.dart';
import '../../orders/data/order_models.dart';
import '../data/payment_models.dart';
import '../data/payments_api.dart';

/// Money recorded on the seller's orders, newest first.
class PaymentsScreen extends ConsumerStatefulWidget {
  const PaymentsScreen({super.key});

  @override
  ConsumerState<PaymentsScreen> createState() => _PaymentsScreenState();
}

class _PaymentsScreenState extends ConsumerState<PaymentsScreen> {
  PaymentFilter _filter = const PaymentFilter();
  final _controller = TextEditingController();
  Timer? _debounce;
  List<Gateway> _gateways = [];

  @override
  void initState() {
    super.initState();
    ref.read(orderRepositoryProvider).options().then((o) {
      if (mounted) setState(() => _gateways = o.gateways);
    }).catchError((_) {});
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _apply(PaymentFilter f) => setState(() => _filter = f);

  void _openMoreFilters() {
    var draftGatewayId = _filter.gatewayId;
    var draftCustomer = _filter.customerSearch;
    var draftTransactionId = _filter.transactionId;
    var draftMin = _filter.minAmount;
    var draftMax = _filter.maxAmount;
    var draftHasAttachments = _filter.hasAttachments;
    var draftReversed = _filter.reversed;
    var draftCreatedFrom = _filter.createdFrom;
    var draftCreatedTo = _filter.createdTo;
    var draftPaidFrom = _filter.paidFrom;
    var draftPaidTo = _filter.paidTo;
    final customerController = TextEditingController(text: draftCustomer ?? '');
    final transactionController = TextEditingController(text: draftTransactionId ?? '');
    final minController = TextEditingController(text: draftMin?.toString() ?? '');
    final maxController = TextEditingController(text: draftMax?.toString() ?? '');
    showFilterSheet(
      context,
      title: 'More filters',
      bodyBuilder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          DropdownButtonFormField<int?>(
            initialValue: draftGatewayId,
            decoration: const InputDecoration(labelText: 'Paid by'),
            items: [
              const DropdownMenuItem(value: null, child: Text('Any payment method')),
              for (final g in _gateways) DropdownMenuItem(value: g.id, child: Text(g.name)),
            ],
            onChanged: (v) => setSheetState(() => draftGatewayId = v),
          ),
          const SizedBox(height: AppSpacing.m),
          TextField(
            controller: customerController,
            decoration: const InputDecoration(labelText: 'Customer'),
            onChanged: (v) => draftCustomer = v,
          ),
          const SizedBox(height: AppSpacing.m),
          TextField(
            controller: transactionController,
            decoration: const InputDecoration(labelText: 'Transaction ID'),
            onChanged: (v) => draftTransactionId = v,
          ),
          const SizedBox(height: AppSpacing.m),
          TextField(
            controller: minController,
            decoration: const InputDecoration(labelText: 'Amount from (USD)'),
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            onChanged: (v) => draftMin = double.tryParse(v),
          ),
          const SizedBox(height: AppSpacing.m),
          TextField(
            controller: maxController,
            decoration: const InputDecoration(labelText: 'Amount up to (USD)'),
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            onChanged: (v) => draftMax = double.tryParse(v),
          ),
          const SizedBox(height: AppSpacing.m),
          DropdownButtonFormField<bool?>(
            initialValue: draftHasAttachments,
            decoration: const InputDecoration(labelText: 'Proof files'),
            items: const [
              DropdownMenuItem(value: null, child: Text('With or without')),
              DropdownMenuItem(value: true, child: Text('Has proof files')),
              DropdownMenuItem(value: false, child: Text('No proof files')),
            ],
            onChanged: (v) => setSheetState(() => draftHasAttachments = v),
          ),
          const SizedBox(height: AppSpacing.m),
          DropdownButtonFormField<bool?>(
            initialValue: draftReversed,
            decoration: const InputDecoration(labelText: 'Reversed'),
            items: const [
              DropdownMenuItem(value: null, child: Text('Show all')),
              DropdownMenuItem(value: true, child: Text('Only reversed ones')),
              DropdownMenuItem(value: false, child: Text('Hide reversed ones')),
            ],
            onChanged: (v) => setSheetState(() => draftReversed = v),
          ),
          const SizedBox(height: AppSpacing.m),
          DateField(label: 'Payment added from', value: draftCreatedFrom, onChanged: (d) => setSheetState(() => draftCreatedFrom = d)),
          const SizedBox(height: AppSpacing.m),
          DateField(label: 'Payment added until', value: draftCreatedTo, onChanged: (d) => setSheetState(() => draftCreatedTo = d)),
          const SizedBox(height: AppSpacing.m),
          DateField(label: 'Money received from', value: draftPaidFrom, onChanged: (d) => setSheetState(() => draftPaidFrom = d)),
          const SizedBox(height: AppSpacing.m),
          DateField(label: 'Money received until', value: draftPaidTo, onChanged: (d) => setSheetState(() => draftPaidTo = d)),
        ]),
      ),
      onClear: () => _apply(PaymentFilter(status: _filter.status, search: _filter.search)),
      onApply: () => _apply(PaymentFilter(
        status: _filter.status,
        search: _filter.search,
        gatewayId: draftGatewayId,
        customerSearch: draftCustomer,
        transactionId: draftTransactionId,
        minAmount: draftMin,
        maxAmount: draftMax,
        hasAttachments: draftHasAttachments,
        reversed: draftReversed,
        createdFrom: draftCreatedFrom,
        createdTo: draftCreatedTo,
        paidFrom: draftPaidFrom,
        paidTo: draftPaidTo,
      )),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Payments')),
        body: Column(children: [
          Padding(
            padding: const EdgeInsets.all(AppSpacing.m),
            child: Row(children: [
              Expanded(
                child: TextField(
                  controller: _controller,
                  decoration: const InputDecoration(hintText: 'Order number', prefixIcon: Icon(Icons.search)),
                  onChanged: (v) {
                    _debounce?.cancel();
                    _debounce = Timer(
                      const Duration(milliseconds: 500),
                      () => _apply(PaymentFilter(
                        status: _filter.status,
                        search: v,
                        gatewayId: _filter.gatewayId,
                        customerSearch: _filter.customerSearch,
                        transactionId: _filter.transactionId,
                        minAmount: _filter.minAmount,
                        maxAmount: _filter.maxAmount,
                        hasAttachments: _filter.hasAttachments,
                        reversed: _filter.reversed,
                        createdFrom: _filter.createdFrom,
                        createdTo: _filter.createdTo,
                        paidFrom: _filter.paidFrom,
                        paidTo: _filter.paidTo,
                      )),
                    );
                  },
                ),
              ),
              const SizedBox(width: AppSpacing.s),
              IconButton(onPressed: _openMoreFilters, icon: Icon(Icons.tune, color: _filter.moreActive ? AppTheme.ink : null)),
            ]),
          ),
          SizedBox(
            height: 44,
            child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: AppSpacing.m), children: [
              for (final (label, value) in const [('All', null), ('Waiting', 'due'), ('Part paid', 'partially_paid'), ('Paid', 'paid')])
                Padding(
                  padding: const EdgeInsets.only(right: AppSpacing.s),
                  child: ChoiceChip(
                    label: Text(label),
                    selected: _filter.status == value,
                    onSelected: (_) => _apply(PaymentFilter(
                      status: value,
                      search: _filter.search,
                      gatewayId: _filter.gatewayId,
                      customerSearch: _filter.customerSearch,
                      transactionId: _filter.transactionId,
                      minAmount: _filter.minAmount,
                      maxAmount: _filter.maxAmount,
                      hasAttachments: _filter.hasAttachments,
                      reversed: _filter.reversed,
                      createdFrom: _filter.createdFrom,
                      createdTo: _filter.createdTo,
                      paidFrom: _filter.paidFrom,
                      paidTo: _filter.paidTo,
                    )),
                  ),
                ),
            ]),
          ),
          Expanded(
            child: CursorList<PaymentRow>(
              fetch: ref.read(paymentsApiProvider).listFetcher(_filter),
              reloadKey: _filter.cacheKey,
              emptyText: 'No payments match.',
              emptyIcon: Icons.payments_outlined,
              itemBuilder: (context, p) => AppCard(
                onTap: () => context.push('/more/payments/${p.id}'),
                child: Row(children: [
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(p.orderNumber, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text(p.customerName, style: const TextStyle(color: AppTheme.neutral)),
                      Text(formatDate(p.paidAt ?? p.createdAt), style: const TextStyle(color: AppTheme.neutral, fontSize: 12)),
                      const SizedBox(height: AppSpacing.xs),
                      if (p.reversed)
                        const StatusBadge(label: 'Reversed', tone: StatusTone.danger)
                      else
                        StatusBadge(label: p.received ? 'Received' : 'Not received yet', tone: p.received ? StatusTone.success : StatusTone.neutral),
                    ]),
                  ),
                  Text(formatUsd(p.amount), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                ]),
              ),
            ),
          ),
        ]),
      );
}
