import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/theme/app_theme.dart';
import '../media/document_picker_helper.dart';
import '../media/image_picker_helper.dart';
import 'local_file_thumb.dart';

/// Picked pictures and documents with a remove button each and two add tiles (proof for a
/// payment, a refund, an update). [max] is shared across both kinds combined.
class PhotoPickerRow extends StatelessWidget {
  const PhotoPickerRow({super.key, required this.files, required this.onChanged, this.max = 10});
  final List<XFile> files;
  final ValueChanged<List<XFile>> onChanged;
  final int max;

  Future<void> _addPhotos(BuildContext context) async {
    final (picked, error) = await ImagePickerHelper.pickMultipleFromGalleryChecked(limit: max - files.length);
    if (error != null && context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error)));
    if (picked.isNotEmpty) onChanged([...files, ...picked.take(max - files.length)]);
  }

  Future<void> _addDocuments(BuildContext context) async {
    final (picked, error) = await DocumentPickerHelper.pickDocumentsChecked();
    if (error != null && context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error)));
    if (picked.isNotEmpty) onChanged([...files, ...picked.take(max - files.length)]);
  }

  @override
  Widget build(BuildContext context) => Wrap(spacing: AppSpacing.s, runSpacing: AppSpacing.s, children: [
        for (var i = 0; i < files.length; i++)
          Stack(children: [
            LocalFileThumb(files[i]),
            Positioned(
              right: 0,
              top: 0,
              child: InkWell(
                onTap: () => onChanged([...files]..removeAt(i)),
                child: const CircleAvatar(radius: 12, backgroundColor: Colors.black54, child: Icon(Icons.close, size: 14, color: Colors.white)),
              ),
            ),
          ]),
        if (files.length < max) ...[
          InkWell(
            onTap: () => _addPhotos(context),
            child: Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(color: Colors.white, border: Border.all(color: AppTheme.border), borderRadius: BorderRadius.circular(8)),
              child: const Icon(Icons.add_a_photo_outlined, color: AppTheme.neutral),
            ),
          ),
          InkWell(
            onTap: () => _addDocuments(context),
            child: Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(color: Colors.white, border: Border.all(color: AppTheme.border), borderRadius: BorderRadius.circular(8)),
              child: const Icon(Icons.attach_file, color: AppTheme.neutral),
            ),
          ),
        ],
      ]);
}
