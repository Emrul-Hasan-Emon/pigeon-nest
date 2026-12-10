import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/config/app_config.dart';

/// Opens a page of the website (e.g. `/seller/register`) in the phone's browser.
Future<void> openWeb(BuildContext context, String path) async {
  final messenger = ScaffoldMessenger.of(context);
  final ok = await launchUrl(Uri.parse('${AppConfig.webBaseUrl}$path'), mode: LaunchMode.externalApplication).catchError((_) => false);
  if (!ok) messenger.showSnackBar(const SnackBar(content: Text('Could not open the website.')));
}

/// Shares a page of the website through the phone's share sheet.
Future<void> shareWeb(String path, {required String text}) => SharePlus.instance.share(ShareParams(text: '$text\n${AppConfig.webBaseUrl}$path'));
