import 'package:image_picker/image_picker.dart';

import 'file_kind.dart';
import 'upload_limits.dart';

/// Picking a picture, one place, so every screen asks the same way (and the
/// same compression) whether it is a shop logo, a product photo or an ID image.
class ImagePickerHelper {
  ImagePickerHelper._();

  static final _picker = ImagePicker();

  static Future<XFile?> pickFromGallery({int imageQuality = 85}) =>
      _picker.pickImage(source: ImageSource.gallery, imageQuality: imageQuality);

  static Future<XFile?> pickFromCamera({int imageQuality = 85}) =>
      _picker.pickImage(source: ImageSource.camera, imageQuality: imageQuality);

  /// Several pictures at once, e.g. a product's media gallery.
  static Future<List<XFile>> pickMultipleFromGallery({int imageQuality = 85, int? limit}) =>
      _picker.pickMultiImage(imageQuality: imageQuality, limit: limit);

  /// Same as [pickFromGallery], but rejects the pick up front when it is over the server's
  /// size limit for [kind] — nothing is returned, and [error] explains why.
  static Future<(XFile? file, String? error)> pickFromGalleryChecked({int imageQuality = 85, String kind = 'image'}) async {
    final file = await pickFromGallery(imageQuality: imageQuality);
    if (file == null) return (null, null);
    final error = await _oversizeError(file, kind);
    return error == null ? (file, null) : (null, error);
  }

  /// Same as [pickMultipleFromGallery], but drops whichever picked files are over the server's
  /// size limit for [kind] — the rest are kept, and [error] (if any) names what was dropped.
  static Future<(List<XFile> files, String? error)> pickMultipleFromGalleryChecked({int imageQuality = 85, int? limit, String kind = 'image'}) async {
    final picked = await pickMultipleFromGallery(imageQuality: imageQuality, limit: limit);
    if (picked.isEmpty) return (picked, null);
    final kept = <XFile>[];
    final rejected = <String>[];
    for (final file in picked) {
      final error = await _oversizeError(file, kind);
      if (error == null) {
        kept.add(file);
      } else {
        rejected.add(error);
      }
    }
    if (rejected.isEmpty) return (kept, null);
    final message = rejected.length == 1 ? rejected.first : '${rejected.length} pictures are too large (the limit here is ${UploadLimits.formatMb(UploadLimits.limitFor(kind))}).';
    return (kept, message);
  }

  /// Several pictures or videos at once, e.g. a product's media gallery — the plugin's mixed
  /// photo+video picker, so a seller isn't limited to [pickMultipleFromGallery]'s images only.
  static Future<List<XFile>> pickMultipleMedia({int? limit}) => _picker.pickMultipleMedia(limit: limit);

  /// Same as [pickMultipleMedia], but rejects whichever picked files are over the server's size
  /// limit for their own kind (image vs video, sniffed from the file name's extension) — the
  /// rest are kept, and [error] (if any) names what was dropped.
  static Future<(List<XFile> files, String? error)> pickMultipleMediaChecked({int? limit}) async {
    final picked = await pickMultipleMedia(limit: limit);
    if (picked.isEmpty) return (picked, null);
    final kept = <XFile>[];
    final rejected = <String>[];
    for (final file in picked) {
      final kind = FileKind.isVideo(file.name) ? 'video' : 'image';
      final error = await _oversizeError(file, kind);
      if (error == null) {
        kept.add(file);
      } else {
        rejected.add(error);
      }
    }
    if (rejected.isEmpty) return (kept, null);
    final message = rejected.length == 1 ? rejected.first : '${rejected.length} files are too large.';
    return (kept, message);
  }

  static Future<String?> _oversizeError(XFile file, String kind) async {
    await UploadLimits.ensureLoaded();
    final max = UploadLimits.limitFor(kind);
    final size = await file.length();
    if (size <= max) return null;
    return UploadLimits.oversizeMessage(file.name, size, max);
  }
}
