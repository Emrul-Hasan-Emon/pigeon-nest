import 'package:file_picker/file_picker.dart';
import 'package:image_picker/image_picker.dart' show XFile;

import 'upload_limits.dart';

/// Picking a PDF as payment proof — the same kind web's own "I have paid" form allows
/// alongside a picture — one place so the screen checks size the same way.
class DocumentPickerHelper {
  DocumentPickerHelper._();

  static const extensions = ['pdf'];

  /// Lets the buyer pick one or more PDFs, dropping whichever are over the server's size
  /// limit for `document` — the rest are kept, and [error] (if any) names what was dropped.
  static Future<(List<XFile> files, String? error)> pickDocumentsChecked() async {
    final picked = await FilePicker.pickFiles(type: FileType.custom, allowedExtensions: extensions);
    if (picked.isEmpty) return (<XFile>[], null);
    final limits = await UploadLimitsService.fetch();
    final max = limits.forKind('document');
    final kept = <XFile>[];
    final rejected = <String>[];
    for (final file in picked) {
      final path = file.path;
      if (path == null) continue;
      final size = await file.length() ?? 0;
      if (size <= max) {
        kept.add(XFile(path, name: file.name));
      } else {
        rejected.add(oversizeMessage(file.name, size, max));
      }
    }
    if (rejected.isEmpty) return (kept, null);
    final message = rejected.length == 1 ? rejected.first : '${rejected.length} files are too large (the limit here is ${formatMb(max)}).';
    return (kept, message);
  }
}
