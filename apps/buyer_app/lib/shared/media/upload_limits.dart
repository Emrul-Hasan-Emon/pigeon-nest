import 'package:dio/dio.dart';

import '../../core/config/app_config.dart';

/// The server's file-upload size rules — fetched once and cached for the
/// app's lifetime. Mirrors apps/client/lib/upload-limits.ts so buyer-facing
/// copy matches across platforms.
class UploadLimits {
  const UploadLimits({required this.limits, required this.overrides, required this.allowed});

  final Map<String, int> limits;
  final Map<String, int> overrides;
  final Map<String, List<String>> allowed;

  /// Matches the server's own defaults (file-validation.constant.ts), in case the
  /// fetch fails or times out.
  static const _fallback = UploadLimits(
    limits: {'image': 5 * 1024 * 1024, 'video': 50 * 1024 * 1024, 'document': 10 * 1024 * 1024},
    overrides: {},
    allowed: {'image': [], 'video': [], 'document': []},
  );

  /// The limit for a kind (image/video/document), or the server's default if unknown.
  int forKind(String kind) => limits[kind] ?? _fallback.limits[kind] ?? 5 * 1024 * 1024;
}

/// Fetches and caches [UploadLimits] once per app run.
class UploadLimitsService {
  UploadLimitsService._();

  static UploadLimits? _cached;
  static Future<UploadLimits>? _pending;

  /// The server's current upload size limits — fetched once and reused for
  /// every later call. Falls back to hardcoded defaults if the fetch fails.
  static Future<UploadLimits> fetch() {
    final cached = _cached;
    if (cached != null) return Future.value(cached);
    return _pending ??= _fetch().then((v) {
      _cached = v;
      _pending = null;
      return v;
    }).catchError((_) {
      _pending = null;
      return UploadLimits._fallback;
    });
  }

  /// The cached limits if already fetched, else the hardcoded fallback — for
  /// call sites that need a synchronous value (e.g. before the first fetch
  /// resolves).
  static UploadLimits get current => _cached ?? UploadLimits._fallback;

  static Future<UploadLimits> _fetch() async {
    final dio = Dio(BaseOptions(
      connectTimeout: const Duration(seconds: 5),
      receiveTimeout: const Duration(seconds: 5),
      headers: {'Accept': 'application/json'},
    ));
    final response = await dio.get<Map<String, dynamic>>('${AppConfig.apiBaseUrl}/config/upload-limits');
    final data = response.data!;
    return UploadLimits(
      limits: (data['limits'] as Map<String, dynamic>).map((k, v) => MapEntry(k, v as int)),
      overrides: (data['overrides'] as Map<String, dynamic>).map((k, v) => MapEntry(k, v as int)),
      allowed: (data['allowed'] as Map<String, dynamic>).map((k, v) => MapEntry(k, (v as List).cast<String>())),
    );
  }
}

String formatMb(int bytes) => '${(bytes / (1024 * 1024)).round()} MB';

/// 1 decimal place — for an actual file's size, which is rarely a round number.
String formatFileSize(int bytes) => '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';

/// The one message every oversize-file rejection should show: what you picked, and the limit.
String oversizeMessage(String fileName, int actualBytes, int maxBytes) =>
    '"$fileName" is ${formatFileSize(actualBytes)} — the limit here is ${formatMb(maxBytes)}.';
