import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:challenger/core/notification_integration_service.dart';
import 'package:firebase_auth/firebase_auth.dart';

/// Simple test function to verify notification system
Future<void> testNotificationSystem(WidgetRef ref) async {
  try {
    final currentUser = FirebaseAuth.instance.currentUser;
    if (currentUser == null) {
      print('❌ No user signed in for notification test');
      return;
    }

    final service = ref.read(notificationIntegrationServiceProvider);

    print('🔔 Testing notification system...');

    // Test like notification
    print('📱 Sending test like notification...');
    await service.sendLikeNotification(
      postId: 'test_post_${DateTime.now().millisecondsSinceEpoch}',
      postAuthorId: currentUser.uid,
      likerUserId: 'test_liker_123',
    );

    // Wait a bit
    await Future.delayed(const Duration(seconds: 2));

    // Test comment notification
    print('💬 Sending test comment notification...');
    await service.sendCommentNotification(
      postId: 'test_post_${DateTime.now().millisecondsSinceEpoch}',
      postAuthorId: currentUser.uid,
      commenterId: 'test_commenter_456',
      commentContent: 'This is a test comment for notification testing!',
    );

    // Wait a bit
    await Future.delayed(const Duration(seconds: 2));

    // Test challenge notification
    print('🏆 Sending test challenge notification...');
    await service.sendChallengeNotification(
      challengeId: 'test_challenge_${DateTime.now().millisecondsSinceEpoch}',
      challengedUserId: currentUser.uid,
      challengerId: 'test_challenger_789',
      challengeType: 'fitness',
      postId: 'test_post_123',
    );

    print('✅ Notification system test completed successfully!');
    print('📋 Check your device for local notifications');
    print('🔥 Check Firestore for notification documents');
  } catch (e) {
    print('❌ Notification system test failed: $e');
  }
}

/// Widget to display test results
class NotificationTestWidget extends ConsumerWidget {
  const NotificationTestWidget({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Card(
      margin: const EdgeInsets.all(16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              '🔔 Notification System Test',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'This will test the notification system by sending test notifications.',
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () => testNotificationSystem(ref),
              child: const Text('Run Notification Test'),
            ),
            const SizedBox(height: 16),
            const Text(
              'Expected Results:',
              style: TextStyle(fontWeight: FontWeight.w500),
            ),
            const SizedBox(height: 8),
            const Text('• Local notifications should appear on your device'),
            const Text(
                '• Notification documents should be created in Firestore'),
            const Text('• Console should show success messages'),
            const Text('• No errors should occur'),
          ],
        ),
      ),
    );
  }
}
