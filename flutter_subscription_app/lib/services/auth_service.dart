import 'package:supabase_flutter/supabase_flutter.dart';

class AppSessionUser {
  final String id;
  final String email;

  const AppSessionUser({
    required this.id,
    required this.email,
  });
}

class AuthService {
  AuthService({required this.supabaseEnabled});

  final bool supabaseEnabled;
  AppSessionUser? _mockUser;

  AppSessionUser? get currentUser {
    if (supabaseEnabled) {
      final user = Supabase.instance.client.auth.currentUser;
      if (user == null) return null;
      return AppSessionUser(id: user.id, email: user.email ?? '');
    }
    return _mockUser;
  }

  Future<void> signIn(String email, String password) async {
    if (supabaseEnabled) {
      await Supabase.instance.client.auth.signInWithPassword(email: email, password: password);
      return;
    }
    _mockUser = AppSessionUser(id: 'mock-user', email: email);
  }

  Future<void> signUp(String email, String password) async {
    if (supabaseEnabled) {
      await Supabase.instance.client.auth.signUp(email: email, password: password);
      return;
    }
    _mockUser = AppSessionUser(id: 'mock-user', email: email);
  }

  Future<void> signOut() async {
    if (supabaseEnabled) {
      await Supabase.instance.client.auth.signOut();
      return;
    }
    _mockUser = null;
  }
}

