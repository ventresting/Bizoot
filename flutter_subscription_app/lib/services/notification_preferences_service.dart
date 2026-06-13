import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../models/notification_preferences.dart';

class NotificationPreferencesService {
  NotificationPreferencesService({required this.supabaseEnabled});

  final bool supabaseEnabled;
  static const _localKey = 'flutter_notification_preferences';
  static const _localKeyPrefix = 'flutter_notification_preferences_';

  String _keyForUser(String userId) => '$_localKeyPrefix$userId';

  Future<NotificationPreferences> loadPreferences(String userId) async {
    if (supabaseEnabled) {
      try {
        final remote = await loadRemotePreferences(userId);
        if (remote != null) {
          await saveLocalPreferences(remote);
          return remote;
        }
      } catch (_) {
        // Fall back to the last local snapshot if Supabase is unavailable.
      }
    }

    return loadLocalPreferences(userId);
  }

  Future<NotificationPreferences?> loadRemotePreferences(String userId) async {
    final response = await Supabase.instance.client
        .from('notification_preferences')
        .select()
        .eq('user_id', userId)
        .maybeSingle();
    if (response == null) return null;
    return NotificationPreferences.fromMap(response, fallbackUserId: userId);
  }

  Future<NotificationPreferences> loadLocalPreferences(String userId) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_keyForUser(userId));
    if (raw == null) {
      return NotificationPreferences.defaults(userId: userId);
    }

    return NotificationPreferences.fromMap(
      jsonDecode(raw) as Map<String, dynamic>,
      fallbackUserId: userId,
    );
  }

  Future<void> savePreferences(NotificationPreferences preferences) async {
    final nextPreferences = preferences.copyWith(updatedAt: DateTime.now());
    await saveLocalPreferences(nextPreferences);
    if (supabaseEnabled) {
      try {
        await saveRemotePreferences(nextPreferences);
      } catch (_) {
        // Keep the local snapshot and let SyncService retry later.
      }
    }
  }

  Future<void> saveRemotePreferences(NotificationPreferences preferences) async {
    await Supabase.instance.client.from('notification_preferences').upsert(preferences.toMap());
  }

  Future<void> saveLocalPreferences(NotificationPreferences preferences) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyForUser(preferences.userId), jsonEncode(preferences.toMap()));
  }

  Future<void> clearLocalCache() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_localKey);
    for (final key in prefs.getKeys().where((key) => key.startsWith(_localKeyPrefix))) {
      await prefs.remove(key);
    }
  }
}
