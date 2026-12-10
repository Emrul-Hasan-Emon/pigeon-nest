import 'dart:convert';
import 'dart:typed_data';

import 'package:share_plus/share_plus.dart';

String _cell(Object? v) {
  final s = v?.toString() ?? '';
  if (s.contains(',') || s.contains('"') || s.contains('\n')) {
    return '"${s.replaceAll('"', '""')}"';
  }
  return s;
}

/// Builds a CSV file from a header row and data rows, then opens the share sheet.
Future<void> shareCsv({required String filename, required List<String> headers, required List<List<Object?>> rows}) async {
  final buffer = StringBuffer()..writeln(headers.map(_cell).join(','));
  for (final row in rows) {
    buffer.writeln(row.map(_cell).join(','));
  }
  final bytes = Uint8List.fromList(utf8.encode(buffer.toString()));
  await SharePlus.instance.share(ShareParams(files: [XFile.fromData(bytes, mimeType: 'text/csv', name: filename)], fileNameOverrides: [filename]));
}
