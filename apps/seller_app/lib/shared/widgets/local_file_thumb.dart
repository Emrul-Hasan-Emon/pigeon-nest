import 'dart:io';

import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/theme/app_theme.dart';
import '../media/file_kind.dart';

/// A just-picked, not-yet-uploaded file: an image thumbnail for a picture, or a chip with
/// its name for anything else (PDF, Word, Excel...) — mirrors `AttachmentStrip`'s split, but
/// for a local, not-yet-uploaded file.
class LocalFileThumb extends StatelessWidget {
  const LocalFileThumb(this.file, {super.key, this.size = 80});
  final XFile file;
  final double size;

  @override
  Widget build(BuildContext context) => FileKind.isImage(file.name)
      ? ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: Image.file(File(file.path), width: size, height: size, fit: BoxFit.cover, errorBuilder: (_, _, _) => Icon(Icons.image_not_supported_outlined, color: AppTheme.neutral)),
        )
      : Container(
          width: size,
          height: size,
          padding: const EdgeInsets.all(AppSpacing.xs),
          decoration: BoxDecoration(color: Colors.white, border: Border.all(color: AppTheme.border), borderRadius: BorderRadius.circular(8)),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            const Icon(Icons.description_outlined, color: AppTheme.neutral),
            const SizedBox(height: 4),
            Text(file.name, maxLines: 2, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: const TextStyle(fontSize: 10)),
          ]),
        );
}
