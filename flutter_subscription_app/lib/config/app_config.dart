class AppConfig {
  static const appName = 'Bizoot';
  static const androidPackagePlaceholder = 'com.bizoot.app';
  static const iosBundlePlaceholder = 'com.bizoot.app';
  static const supportEmail = 'support@bizoot.com';
  static const privacyPolicyUrl = 'https://www.bizoot.app/privacy';
  static const termsOfServiceUrl = 'https://www.bizoot.app/terms';
  static const marketingSiteUrl = 'https://www.bizoot.app';

  static const supabaseUrl = String.fromEnvironment('SUPABASE_URL');
  static const supabaseAnonKey = String.fromEnvironment('SUPABASE_ANON_KEY');

  static const enableDevTools = bool.fromEnvironment('BIZOOT_DEV_TOOLS', defaultValue: false);

  static bool get isSupabaseConfigured => supabaseUrl.isNotEmpty && supabaseAnonKey.isNotEmpty;
}
