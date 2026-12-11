import 'dart:io';

import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/theme/app_theme.dart';
import '../media/file_kind.dart';

/// A just-picked, not-yet-uploaded file: an image thumbnail for a picture, or a chip with
/// its name for anything else (a PDF) — for proof of payment attached before it is sent.
class LocalFileThumb extends StatelessWidget {
  const LocalFileThumb(this.file, {super.key, this.size = 64});
  final XFile file;
  final double size;

  @override
  Widget build(BuildContext context) => FileKind.isImage(file.name)
      ? ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: Image.file(File(file.path), width: size, height: size, fit: BoxFit.cover, errorBuilder: (_, _, _) => const Icon(Icons.image_not_supported_outlined, color: AppTheme.slate)),
        )
      : Container(
          width: size,
          height: size,
          padding: const EdgeInsets.all(4),
          decoration: BoxDecoration(color: Colors.white, border: Border.all(color: AppTheme.line), borderRadius: BorderRadius.circular(8)),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            const Icon(Icons.picture_as_pdf_outlined, color: AppTheme.slate),
            const SizedBox(height: 4),
            Text(file.name, maxLines: 2, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: const TextStyle(fontSize: 9)),
          ]),
        );
}
