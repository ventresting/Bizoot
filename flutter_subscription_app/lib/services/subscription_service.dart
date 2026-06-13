class SubscriptionActionResult {
  final bool success;
  final bool cancelled;
  final bool premiumActive;
  final String? message;

  const SubscriptionActionResult({
    required this.success,
    this.cancelled = false,
    this.premiumActive = false,
    this.message,
  });
}

class SubscriptionService {
  SubscriptionService();

  bool get hasBillingEnabled => false;

  bool get hasRevenueCatConfig => false;

  Future<void> initializeRevenueCat(String userId) async {
    return;
  }

  Future<SubscriptionActionResult> purchaseMonthlySubscription() async {
    return const SubscriptionActionResult(
      success: false,
      premiumActive: false,
      message:
          'Premium checkout is being prepared and is not available in this build yet.',
    );
  }

  Future<SubscriptionActionResult> restorePurchases() async {
    return const SubscriptionActionResult(
      success: false,
      premiumActive: false,
      message: 'Purchase restore is not available in this build yet.',
    );
  }

  Future<bool> checkPremiumEntitlement() async {
    return false;
  }

  Future<String> currentPriceLabel() async {
    return '';
  }

  Future<void> openManageSubscriptions() async {
    return;
  }

  Future<void> logout() async {
    return;
  }
}
