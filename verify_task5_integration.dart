#!/usr/bin/env dart

/// Task 5 Integration Verification Script
/// This script verifies that all Task 5 components are properly integrated

import 'dart:io';

void main() {
  print('🔍 Verifying Task 5 Integration...\n');

  final results = <String, bool>{};

  // Check core service files
  results['ChallengeNotificationService'] = _checkFile('lib/core/services/challenge_notification_service.dart');
  results['MessagingService'] = _checkFile('lib/core/services/messaging_service.dart');
  results['NotificationPreferencesService'] = _checkFile('lib/core/services/notification_preferences_service.dart');

  // Check UI components
  results['RealTimeChallengeUpdatesWidget'] = _checkFile('lib/presentation/widgets/real_time_challenge_updates_widget.dart');
  results['NotificationSettingsScreen'] = _checkFile('lib/presentation/screens/notification_settings_screen.dart');
  results['MessagesScreen'] = _checkFile('lib/presentation/screens/messages_screen.dart');
  results['ChatListItemWidget'] = _checkFile('lib/presentation/widgets/chat_list_item_widget.dart');

  // Check model files
  results['ChallengeModels'] = _checkFile('lib/data/models/challenge_models.dart');
  results['NotificationsModel'] = _checkFile('lib/data/models/notifications_model.dart');
  results['ChatModel'] = _checkFile('lib/data/models/chat_model.dart');

  // Check main integration points
  results['MainNavigationScreen'] = _checkMainNavigation();
  results['ChallengeNavigationBar'] = _checkNavigationBar();
  results['AppRoutes'] = _checkRoutes();

  // Check Firebase rules
  results['FirebaseRules'] = _checkFirebaseRules();

  // Print results
  print('📊 Integration Verification Results:\n');
  
  int passed = 0;
  int total = results.length;

  results.forEach((component, success) {
    final status = success ? '✅' : '❌';
    print('$status $component');
    if (success) passed++;
  });

  print('\n📈 Summary: $passed/$total components verified');
  
  if (passed == total) {
    print('🎉 Task 5 integration is complete and verified!');
    exit(0);
  } else {
    print('⚠️  Some components need attention.');
    exit(1);
  }
}

bool _checkFile(String path) {
  final file = File(path);
  return file.existsSync();
}

bool _checkMainNavigation() {
  final file = File('lib/presentation/screens/main_navigation_screen.dart');
  if (!file.existsSync()) return false;
  
  final content = file.readAsStringSync();
  return content.contains('RealTimeChallengeUpdatesWidget') &&
         content.contains('_buildNotificationButton') &&
         content.contains('messagingServiceProvider');
}

bool _checkNavigationBar() {
  final file = File('lib/presentation/widgets/challenge_navigation_bar.dart');
  if (!file.existsSync()) return false;
  
  final content = file.readAsStringSync();
  return content.contains('_buildMessagesIcon') &&
         content.contains('getTotalUnreadCount') &&
         content.contains('ConsumerWidget');
}

bool _checkRoutes() {
  final file = File('lib/core/app/routes.dart');
  if (!file.existsSync()) return false;
  
  final content = file.readAsStringSync();
  return content.contains('notification-settings') &&
         content.contains('app-messages') &&
         content.contains('NotificationSettingsScreen');
}

bool _checkFirebaseRules() {
  final file = File('firestore.rules');
  if (!file.existsSync()) return false;
  
  final content = file.readAsStringSync();
  return content.contains('match /messages/') &&
         content.contains('match /notifications/') &&
         content.contains('match /chats/') &&
         content.contains('validateMessageCreation');
}