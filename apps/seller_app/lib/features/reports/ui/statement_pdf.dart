import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

import '../../../shared/format/money.dart';
import '../data/report_models.dart';
import 'statements_screen.dart';

/// Builds the monthly statement as a PDF the seller can share or print.
Future<List<int>> buildStatement(Statement s, {required String shopName}) async {
  final doc = pw.Document();
  final bold = pw.TextStyle(fontWeight: pw.FontWeight.bold);
  pw.Widget row(String a, String b, {bool strong = false}) => pw.Padding(
        padding: const pw.EdgeInsets.symmetric(vertical: 2),
        child: pw.Row(mainAxisAlignment: pw.MainAxisAlignment.spaceBetween, children: [
          pw.Text(a, style: strong ? bold : null),
          pw.Text(b, style: strong ? bold : null),
        ]),
      );

  pw.Widget group(String title, List<Map<String, dynamic>> rows, String Function(Map<String, dynamic>) left, String Function(Map<String, dynamic>) amount) {
    if (rows.isEmpty) return pw.SizedBox();
    return pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
      pw.SizedBox(height: 10),
      pw.Text(title, style: bold),
      for (final r in rows) row(left(r), amount(r)),
    ]);
  }

  doc.addPage(pw.MultiPage(
    pageFormat: PdfPageFormat.a4,
    margin: const pw.EdgeInsets.all(36),
    build: (_) => [
      pw.Row(mainAxisAlignment: pw.MainAxisAlignment.spaceBetween, children: [
        pw.Text(shopName, style: pw.TextStyle(fontSize: 20, fontWeight: pw.FontWeight.bold)),
        pw.Text('STATEMENT', style: pw.TextStyle(fontSize: 20, fontWeight: pw.FontWeight.bold)),
      ]),
      pw.SizedBox(height: 4),
      pw.Text('${s.month} (${s.from} to ${s.to})'),
      pw.SizedBox(height: 14),
      row('Paid orders', '${(s.figures['paidOrders'] ?? 0).toInt()}'),
      for (final (label, k) in statementLines) row(label, formatUsd(s.figures[k] ?? 0), strong: k == 'youKeep' || k == 'owedAtEnd'),
      group('Orders', s.orders, (r) => '${r['orderNumber']} · ${r['date']}', (r) => formatUsd((r['youKeep'] as num?) ?? 0)),
      group('Refunds', s.refunds, (r) => '${r['orderNumber'] ?? r['date'] ?? ''}', (r) => formatUsd((r['amount'] as num?) ?? 0)),
      group('Payments to the marketplace', s.payments, (r) => '${r['date']} ${r['note'] ?? ''}', (r) => formatUsd((r['amount'] as num?) ?? 0)),
    ],
  ));
  return doc.save();
}

/// Opens the system share/print sheet with the statement PDF.
Future<void> shareStatement(BuildContext context, Statement s, {String shopName = 'The Pigeon Market'}) async {
  try {
    final bytes = await buildStatement(s, shopName: shopName);
    await Printing.sharePdf(bytes: Uint8List.fromList(bytes), filename: 'statement-${s.month}.pdf');
  } catch (_) {
    if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Could not make the statement.')));
  }
}
