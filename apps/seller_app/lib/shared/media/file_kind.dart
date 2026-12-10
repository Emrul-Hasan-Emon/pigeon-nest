/// Sniffs whether a file name is an image, a video or something else, by its extension —
/// matching the server's own `IMAGE_EXTENSIONS`/`VIDEO_EXTENSIONS` (`file-validation.constant.ts`),
/// so the client can decide on a thumbnail or a size limit before anything is uploaded.
class FileKind {
  FileKind._();

  static const imageExtensions = {'jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'heic', 'heif'};
  static const videoExtensions = {'mp4', 'webm', 'mov'};

  static String extensionOf(String name) {
    final dot = name.lastIndexOf('.');
    return dot == -1 ? '' : name.substring(dot + 1).toLowerCase();
  }

  static bool isImage(String name) => imageExtensions.contains(extensionOf(name));
  static bool isVideo(String name) => videoExtensions.contains(extensionOf(name));
}
