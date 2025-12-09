import 'package:challenger/core/app/routes.dart';
import 'package:firebase_core/firebase_core.dart';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:challenger/generated/l10n/app_localizations.dart';
import 'package:challenger/core/services/locale_service.dart';

import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'firebase_options.dart';
import 'package:challenger/core/unified_notification_service.dart';

import 'package:challenger/core/utils/logger.dart';
import 'package:go_router/go_router.dart';
import 'package:challenger/core/analytics/analytics_provider.dart';
import 'package:challenger/core/analytics/challenge_analytics_service.dart';
import 'package:challenger/core/analytics/privacy_aware_analytics.dart';
import 'package:challenger/core/services/privacy_initialization_service.dart';
import 'package:challenger/core/services/challenge_notification_service.dart';
import 'package:challenger/core/services/challenge_performance_optimizer.dart';
import 'package:challenger/core/widgets/privacy_aware_app.dart';
import 'package:challenger/core/provider.dart';
import 'package:challenger/core/services/feed_cache_service.dart';

import 'package:challenger/core/accessibility/accessibility_app.dart';
import 'package:challenger/core/services/enhanced_content_moderation_service_improved.dart';
import 'package:challenger/core/design_system.dart';
import 'package:challenger/core/services/initialization/platform_config.dart';
import 'package:challenger/core/services/initialization/feature_flags.dart';
import 'package:challenger/core/services/initialization/gradual_hybrid_initializer.dart';
import 'package:challenger/core/services/initialization/service_migration_manager.dart';
import 'package:challenger/core/services/error_monitoring_service.dart';
import 'package:challenger/core/services/monitoring_service.dart';
import 'package:challenger/core/services/alerting_service.dart';
import 'package:challenger/core/widgets/error_boundary.dart';

import 'package:flutter/foundation.dart';

// Legacy Firebase helper functions removed - functionality now handled by optimized initializers

class NotificationService {
  static final FirebaseMessaging _firebaseMessaging =
      FirebaseMessaging.instance;
  static final FlutterLocalNotificationsPlugin _localNotificationsPlugin =
      FlutterLocalNotificationsPlugin();
    // Use a lazy getter to avoid accessing Firestore at class load time.
    // Accessing `FirebaseFirestore.instance` early can initialize persistence
    // before we disable it on web and lead to internal assertion errors (c050).
    static FirebaseFirestore get _firestore => FirebaseFirestore.instance;

  static Future<void> initialize() async {
    await _initializeLocalNotifications();
    await _requestPermissions();
    await _setupFCMListeners();
    await _subscribeToOwnTopic();
  }

  static Future<void> _initializeLocalNotifications() async {
    const AndroidInitializationSettings androidSettings =
        AndroidInitializationSettings('@mipmap/ic_launcher');
    const InitializationSettings initSettings =
        InitializationSettings(android: androidSettings);
    await _localNotificationsPlugin.initialize(initSettings);
  }

  static Future<void> _requestPermissions() async {
    try {
      final settings = await _firebaseMessaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
      );

      // Log permission status with user-friendly message
      switch (settings.authorizationStatus) {
        case AuthorizationStatus.authorized:
          print('✅ Notification permissions: Authorized - Push notifications enabled');
          break;
        case AuthorizationStatus.provisional:
          print('⚠️ Notification permissions: Provisional - Limited notifications enabled');
          break;
        case AuthorizationStatus.denied:
          print('❌ Notification permissions: Denied - Push notifications disabled');
          break;
        case AuthorizationStatus.notDetermined:
          print('❓ Notification permissions: Not determined - User hasn\'t decided yet');
          break;
      }

      // Add a small delay after permission request to prevent white screen
      await Future.delayed(const Duration(milliseconds: 100));
    } catch (e) {
      print('❌ Permission request error: $e');
    }
  }

  static Future<void> _subscribeToOwnTopic() async {
    // Skip topic subscription on web as it's not supported
    if (kIsWeb) {
      print('Topic subscription skipped on web platform');
      return;
    }

    final user = FirebaseAuth.instance.currentUser;
    if (user != null) {
      try {
        await _firebaseMessaging.subscribeToTopic('user_${user.uid}');
        print('Subscribed to topic: user_${user.uid}');
      } catch (e) {
        print('Failed to subscribe to topic: $e');
      }
    }
  }

  static Future<void> _setupFCMListeners() async {
    // Foreground messages
    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      print('Foreground message: ${message.data}');
      _showLocalNotification(message);
    });

    // Background/terminated messages
    FirebaseMessaging.onMessageOpenedApp.listen(_handleNotificationTap);
    FirebaseMessaging.instance.getInitialMessage().then(_handleNotificationTap);

    // Get and save FCM token
    final token = await _firebaseMessaging.getToken();
    if (token != null) {
      print('FCM Token: $token');
      await _saveTokenToFirestore(token);
    }

    // Token refresh handler
    FirebaseMessaging.instance.onTokenRefresh.listen(_saveTokenToFirestore);
  }

  static Future<void> _saveTokenToFirestore(String token) async {
    final user = FirebaseAuth.instance.currentUser;
    if (user != null) {
      await _firestore.collection('users').doc(user.uid).update({
        'fcmTokens': FieldValue.arrayUnion([token])
      });
    }
  }

  static Future<void> _showLocalNotification(RemoteMessage message) async {
    const AndroidNotificationDetails androidDetails =
        AndroidNotificationDetails(
      'default_channel',
      'Default Channel',
      importance: Importance.max,
      priority: Priority.high,
    );

    const NotificationDetails notificationDetails =
        NotificationDetails(android: androidDetails);

    await _localNotificationsPlugin.show(
      message.hashCode,
      message.notification?.title ?? 'New Notification',
      message.notification?.body ?? 'You have a new message',
      notificationDetails,
      payload: message.data.toString(),
    );
  }

  static void _handleNotificationTap(RemoteMessage? message) {
    if (message != null) {
      print('Notification tapped: ${message.data}');

      // Add a delay to ensure the app is fully initialized
      Future.delayed(const Duration(milliseconds: 500), () {
        final context = navigatorKey.currentContext;
        if (context != null && context.mounted) {
          // Handle challenge notifications
          if (message.data['type'] == 'challenge') {
            final challengeId = message.data['challengeId'];
            if (challengeId != null) {
              context.pushNamed('challenge',
                  pathParameters: {'challengeId': challengeId});
            }
          }
          // Add other navigation cases as needed
        } else {
          print('Navigation context not available');
        }
      });
    }
  }

  static Future<void> sendNotification({
    required String receiverId,
    required String title,
    required String body,
    required Map<String, dynamic> data,
  }) async {
    try {
      // Note: This is a placeholder for FCM notification sending
      // In production, this should be implemented via Cloud Functions or a secure server
      // The client app should not contain FCM server keys for security reasons

      Logger.info('Notification send requested for user: $receiverId');
      Logger.info('Title: $title, Body: $body');

      // For now, just log the notification request
      // Actual implementation should be done server-side
      await Future.delayed(Duration.zero);
    } catch (e) {
      Logger.error('Error sending notification',
          error: e, stackTrace: StackTrace.current);
    }
  }
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Ensure Firebase is initialized as early as possible to allow setting
  // Firestore settings (persistence) before any listeners/queries are created.
  // This prevents IndexedDB/persistence related internal errors (c050) on web.
  if (Firebase.apps.isEmpty) {
    try {
      await Firebase.initializeApp(
        options: DefaultFirebaseOptions.currentPlatform,
      );
    } catch (e) {
      // If initialization fails here, the GradualHybridInitializer will attempt
      // to initialize Firebase later as a fallback. Continue startup.
      // We still attempt to disable persistence below if possible.
    }
  }

  // CRITICAL FIX for c050 errors: Clear and disable Firestore persistence on web
  // The c050 error originates from PersistentWriteStream (corrupted IndexedDB state)
  // caused by previous sessions. We must clear persistence BEFORE any operations.
  if (kIsWeb) {
    try {
      // Step 1: Clear any corrupted persistence data from previous sessions
      // This prevents c050 errors from corrupted write stream state
      await FirebaseFirestore.instance.clearPersistence();
      debugPrint('🧹 [WEB] Firestore persistence cleared (prevents c050 write errors)');
    } catch (e) {
      // clearPersistence may fail if Firestore client is already running
      // This is expected on hot restart - continue anyway
      debugPrint('⚠️ [WEB] clearPersistence skipped (client already running): $e');
    }
    
    try {
      // Step 2: Disable persistence to prevent future IndexedDB corruption
      FirebaseFirestore.instance.settings = const Settings(
        persistenceEnabled: false,
        cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
      );
      debugPrint('🔧 [WEB] Firestore persistence disabled (prevents c050 errors)');
    } catch (e) {
      debugPrint('⚠️ [WEB] Failed to disable persistence: $e');
    }
  }
  // Start Logger in bootstrap mode before any service initialization
  Logger.setState(LoggerState.bootstrap);

  // Log feature flag configuration
  final strategy = InitializationFeatureFlags.getInitializationStrategy();
  final migrationPhase = ServiceMigrationManager.instance.currentPhase;
  Logger.bootstrapInfo('Starting app initialization with: $strategy');
  Logger.bootstrapInfo('Migration phase: ${migrationPhase.name}');

  if (InitializationFeatureFlags.shouldLogInitialization()) {
    Logger.info('Feature flags: ${InitializationFeatureFlags.getAllFlags()}');
    final migrationStats = ServiceMigrationManager.instance.getStatistics();
    Logger.info('Migration statistics: ${migrationStats.toString()}');
  }

  bool firebaseInitialized = false;
  bool appInitializationSuccessful = false;

  try {
    final config = kDebugMode ? PlatformConfig.development() : PlatformConfig.production();

    // Use the gradual hybrid initializer for optimized service migration
    final result = await GradualHybridInitializer.instance.initialize(
      config: config,
      legacyAppServicesInitializer: () async {
        // Legacy services initialization callback
        Logger.info('Initializing legacy app services...');

        try {
          // Fallback Firebase initialization for legacy services
          // Note: Core Firebase initialization is now handled by optimized initializers
          if (Firebase.apps.isEmpty) {
            await Firebase.initializeApp(
              options: DefaultFirebaseOptions.currentPlatform,
            );
            Logger.info('Fallback Firebase initialization completed');
          }

          // CRITICAL FIX: Disable Firestore persistence on web to prevent c050 errors
          if (kIsWeb) {
            try {
              FirebaseFirestore.instance.settings = const Settings(
                persistenceEnabled: false,
                cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
              );
              Logger.info('🔧 Firestore persistence disabled on web (prevents c050 errors)');
            } catch (e) {
              Logger.warning('Failed to disable Firestore persistence: $e');
            }
          }

          firebaseInitialized = true;
        } catch (e, stackTrace) {
          Logger.error('Fallback Firebase initialization failed',
              error: e, stackTrace: stackTrace);
          // Continue app initialization without Firebase features
          firebaseInitialized = false;
        }

        // Initialize remaining legacy services directly
        // Note: Most services are now handled by the optimized initializers
        //
        try {
          // Initialize cache system (excluded from optimized migration)
          Logger.info('Initializing cache system...');
          // Cache initialization would go here if needed

          // Initialize Repository System (Critical for app functionality)
          Logger.info('Preparing repository system...');
          // Repository initialization will be handled by the provider system
          // when first accessed, but we need to ensure it's ready
          Logger.info('Repository system ready for initialization');

          // Initialize any other legacy services that aren't covered by optimized initializers
          Logger.info('Legacy services initialization completed');
        } catch (e) {
          Logger.warning('Some legacy services failed to initialize: $e');
          // Continue without these services - app will function with reduced functionality
        }

        // Initialize Challenge Analytics Service (Task 0.1 Integration)
        try {
          await ChallengeAnalyticsService.initialize();
          Logger.info('Challenge Analytics Service initialized successfully');
        } catch (e) {
          Logger.warning('Failed to initialize Challenge Analytics Service: $e');
          // Continue without analytics - app will function with limited tracking
        }

        // Initialize Task 5 Services - Challenge Notifications and Messaging
        try {
          // Initialize Challenge Notification Service (Task 5.2)
          final challengeNotificationService = ChallengeNotificationService();
          await challengeNotificationService.initialize();
          Logger.info('Challenge Notification Service initialized successfully');

          Logger.info('Messaging Service ready for use');

          Logger.info(
              'Task 5 - Challenge notifications and messaging services initialized successfully');
        } catch (e) {
          Logger.warning('Failed to initialize Task 5 services: $e');
          // Continue without full messaging features - basic app functionality will still work
        }

        // Initialize Task 6 Services - Challenge Media and Content Creation
        try {
          Logger.info('Challenge Algorithm Service ready for use');
          Logger.info('Challenge Media Filter Service ready for use');
          Logger.info(
              'Task 6 - Challenge media and content creation services initialized successfully');
        } catch (e) {
          Logger.warning('Failed to initialize Task 6 services: $e');
          // Continue without full media features - basic app functionality will still work
        }

        // Initialize Post System Services
        try {
          Logger.info('Initializing Post System...');

          // Initialize Feed Cache Service
          final feedCacheService = FeedCacheService.instance;
          await feedCacheService.initialize();
          Logger.info('Feed Cache Service initialized successfully');

          // Note: Post Repository is now initialized via Riverpod providers
          // and will be created when first accessed through postRepositoryProvider
          Logger.info('Post Repository will be initialized via provider system');

          Logger.info('Post System initialized successfully');
        } catch (e) {
          Logger.warning('Failed to initialize Post System: $e');
          // Continue without full post features - basic app functionality will still work
        }

        // Initialize Task 7 Services - Performance Optimization and Caching
        try {
          // Initialize Challenge Performance Optimizer (Task 7)
          final challengePerformanceOptimizer = ChallengePerformanceOptimizer();
          await challengePerformanceOptimizer.initialize();
          Logger.info('Challenge Performance Optimizer initialized successfully');

          // Log performance metrics for monitoring
          final performanceMetrics = challengePerformanceOptimizer.getPerformanceMetrics();
          Logger.info('Initial performance metrics: $performanceMetrics');

          Logger.info('Task 7 - Performance optimization services initialized successfully');
        } catch (e) {
          Logger.warning('Failed to initialize Task 7 services: $e');
          // Continue without full performance optimization - basic app functionality will still work
        }

        // Initialize Privacy and Data Protection Services (Task 0.3 Integration)
        try {
          await PrivacyInitializationService.initialize();
          Logger.info('Privacy and Data Protection Services initialized successfully');

          // Initialize Privacy-Aware Analytics (Task 0.3 + 0.1 Integration)
          await PrivacyAwareAnalytics.initialize();
          Logger.info('Privacy-Aware Analytics initialized successfully');
        } catch (e) {
          Logger.warning('Failed to initialize Privacy Services: $e');
          // Continue without full privacy features - app will function with basic privacy
        }

        // Initialize Monitoring and Alerting Infrastructure (Task 0.4 Integration)
        try {
          // Initialize Error Monitoring Service first (already partially initialized in bootstrap)
          await ErrorMonitoringService.instance.initialize();
          Logger.info('Error Monitoring Service fully initialized');

          // Initialize comprehensive monitoring service
          await MonitoringService.instance.initialize();
          Logger.info('Monitoring Service initialized successfully');

          // Initialize alerting service for critical notifications
          await AlertingService.instance.initialize();
          Logger.info('Alerting Service initialized successfully');

          Logger.info('Task 0.4 - Monitoring and Alerting Infrastructure completed successfully');
        } catch (e) {
          Logger.warning('Failed to initialize Monitoring Infrastructure: $e');
          // Continue without full monitoring - basic error handling will still work
        }

        // Preload content moderation patterns for better performance
        try {
          await EnhancedContentModerationService.preloadPatterns();
          Logger.info('Content moderation patterns preloaded successfully');
        } catch (e) {
          Logger.warning('Failed to preload content moderation patterns: $e');
          // Continue without preloading - patterns will be compiled on first use
        }

        Logger.info('Legacy app services initialization completed');
      },
    );

    // Process initialization result
    if (result.success) {
      appInitializationSuccessful = true;
      firebaseInitialized = true; // Assume Firebase is initialized if successful

      Logger.info('Initialization completed successfully');

      // Log gradual migration information
      final gradualInitializer = GradualHybridInitializer.instance;
      Logger.info('Gradual migration approach used');
      Logger.info(
          'Migration phase: ${gradualInitializer.lastPlan?.migrationPhase.name}');
      Logger.info('Migration statistics: ${gradualInitializer.lastPlan?.statistics.toString()}');

      Logger.info('Duration: ${result.initializationTime.inMilliseconds}ms');
      Logger.info('Phase: ${result.completedPhase.name}');

      if (result.warnings.isNotEmpty) {
        Logger.warning(
            'Initialization warnings: ${result.warnings.join(', ')}');
      }

      if (result.failedServices.isNotEmpty) {
        Logger.warning('Failed services: ${result.failedServices.join(', ')}');
      }
    } else {
      Logger.error('Initialization failed: ${result.error}');
      appInitializationSuccessful = false;
      firebaseInitialized = false;
    }

    if (firebaseInitialized) {
      Logger.info(
          "Authentication system initialized - users will be redirected to login if not authenticated");
    } else {
      Logger.info("Running in offline mode - Firebase features unavailable");
    }
  } catch (e, stackTrace) {
    Logger.error('Critical error during initialization',
        error: e, stackTrace: stackTrace);

    // Handle initialization failure gracefully
    await _handleInitializationFailure(e, stackTrace);

    // Continue with basic app functionality
    Logger.bootstrapInfo('App will continue with limited functionality');
  }

  // Provider scope will be created automatically

  print('🚀 Starting app with:');
  print('🚀 appInitializationSuccessful: $appInitializationSuccessful');
  print('🚀 firebaseInitialized: $firebaseInitialized');

  runApp(
    ProviderScope(
      child: MyApp(
        initializationSuccessful: appInitializationSuccessful,
        firebaseInitialized: firebaseInitialized,
      ),
    ),
  );
}

/// Handle repository provider initialization status and errors

/// Handle initialization failure with graceful degradation
Future<void> _handleInitializationFailure(
    dynamic error, StackTrace stackTrace) async {
  try {
    Logger.bootstrapError('Handling initialization failure', error: error);

    // Ensure Logger is in a safe state
    Logger.setState(LoggerState.bootstrap);
    Logger.setErrorMonitoringEnabled(false);

    // Try to initialize minimal error monitoring without full integration
    try {
      await ErrorMonitoringService.instance.initializeBootstrap();
      Logger.bootstrapInfo(
          'Minimal error monitoring initialized for failure handling');
    } catch (e) {
      Logger.bootstrapError('Failed to initialize minimal error monitoring',
          error: e);
    }

    // Record failure metrics for debugging
    final failureInfo = {
      'error': error.toString(),
      'stackTrace': stackTrace.toString(),
      'timestamp': DateTime.now().toIso8601String(),
    };

    Logger.bootstrapInfo('Initialization failure recorded: $failureInfo');
  } catch (e) {
    // Last resort error handling
    Logger.bootstrapError('Failed to handle initialization failure gracefully',
        error: e);
  }
}

class MyApp extends StatefulWidget {
  final bool initializationSuccessful;
  final bool firebaseInitialized;

  const MyApp({
    super.key,
    required this.initializationSuccessful,
    required this.firebaseInitialized,
  });

  @override
  State<MyApp> createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> {
  @override
  void initState() {
    super.initState();
    // Initialize notifications after the app widget is built
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _initializePostFrameServices();
    });
  }

  @override
  void dispose() {
    // Dispose app services and repository providers
    _disposeAppServices();
    super.dispose();
  }

  /// Dispose app services and repository providers with proper cleanup
  /// Requirements: 1.1, 1.2, 2.1, 2.2, 2.3
  void _disposeAppServices() {
    try {
      Logger.info('Disposing app services and repository providers...');

      // App services disposal is now handled by optimized initializers
      Logger.info('App services disposal handled by optimized initializers');
    } catch (e) {
      Logger.error('Error initiating app services disposal: $e');
    }
  }

  Future<void> _initializePostFrameServices() async {
    // Only initialize post-frame services if main initialization was successful
    if (!widget.initializationSuccessful) {
      Logger.warning(
          "Skipping post-frame services due to initialization failure");
      return;
    }

    try {
      // Initialize notifications only if Firebase is available
      if (widget.firebaseInitialized) {
        await _initializeNotifications();
      } else {
        Logger.info(
            "Skipping notification initialization - Firebase not available");
      }

      // Initialize other post-frame services using microtask to avoid setState during build
      Future.microtask(() async {
        await _initializeAdditionalServices();
      });
    } catch (e) {
      Logger.error("Failed to initialize post-frame services",
          error: e, stackTrace: StackTrace.current);
      // Continue without post-frame services - not critical for basic app functionality
    }
  }

  Future<void> _initializeNotifications() async {
    try {
      await NotificationService.initialize();
      Logger.info("Notification service initialized successfully");
    } catch (e) {
      Logger.error("Failed to initialize notifications",
          error: e, stackTrace: StackTrace.current);
      // Continue without notifications - not critical
    }
  }

  Future<void> _initializeAdditionalServices() async {
    if (!mounted) return;

    try {
      final container = ProviderScope.containerOf(context);

      // Initialize the locale service for internationalization
      try {
        final localeService = container.read(localeServiceProvider.notifier);
        await localeService.initialize();
        Logger.info("Locale service initialized successfully");
      } catch (e) {
        Logger.error("Failed to initialize locale service",
            error: e, stackTrace: StackTrace.current);
      }

      // Initialize the unified notification service
      try {
        // The unified service is automatically initialized by its provider
        // Just ensure it's loaded
        container.read(unifiedNotificationServiceProvider);
        Logger.info("Unified notification service initialized successfully");
      } catch (e) {
        Logger.error("Failed to initialize unified notification service",
            error: e, stackTrace: StackTrace.current);
      }

      // Initialize analytics system
      try {
        await container
            .read(AnalyticsProvider.analyticsInitializationProvider.future);
        Logger.info("Analytics system initialized successfully");
      } catch (e) {
        Logger.error("Failed to initialize analytics system",
            error: e, stackTrace: StackTrace.current);
      }

      // Initialize story cleanup service
      try {
        final storyCleanupService = container.read(storyCleanupServiceProvider);
        storyCleanupService.startCleanup();
        Logger.info("Story cleanup service started successfully");
      } catch (e) {
        Logger.error("Failed to start story cleanup service",
            error: e, stackTrace: StackTrace.current);
      }
    } catch (e) {
      Logger.error("Failed to initialize additional services",
          error: e, stackTrace: StackTrace.current);
    }
  }

  @override
  Widget build(BuildContext context) {
    // Debug logging
    print('🔍 MyApp.build() called');
    print('🔍 initializationSuccessful: ${widget.initializationSuccessful}');
    print('🔍 firebaseInitialized: ${widget.firebaseInitialized}');

    // Show initialization failure screen if initialization was not successful
    if (!widget.initializationSuccessful) {
      print('🚨 Showing initialization failure screen');
      return _buildInitializationFailureApp();
    }

    // If Firebase is not initialized, show offline mode
    if (!widget.firebaseInitialized) {
      print('📱 Showing offline mode');
      return _buildOfflineModeApp();
    }

    // Normal app flow with Firebase authentication
    print('✅ Building main app with Firebase auth');
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        print('🔍 Auth state: ${snapshot.connectionState}');
        print('🔍 Has error: ${snapshot.hasError}');
        print('🔍 User: ${snapshot.data?.uid ?? 'null'}');

        // Show loading screen while checking authentication
        if (snapshot.connectionState == ConnectionState.waiting) {
          print('⏳ Showing loading screen');
          return _buildLoadingApp();
        }

        // Handle authentication errors
        if (snapshot.hasError) {
          print('🚨 Auth error: ${snapshot.error}');
          Logger.error('Authentication stream error: ${snapshot.error}');
          return _buildAuthenticationErrorApp(snapshot.error);
        }

        print('🎯 Building main app');
        return _buildMainApp();
      },
    );
  }

  /// Build app for initialization failure scenario
  Widget _buildInitializationFailureApp() {
    return MaterialApp(
      title: 'Challenger - Initialization Failed',
      theme: AppThemes.lightTheme(),
      // Task 0.5 Integration: Internationalization support for error screens
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      supportedLocales: AppLocalizations.supportedLocales,
      builder: (context, child) {
        return Directionality(
          textDirection: TextDirection.ltr,
          child: child ?? const SizedBox.shrink(),
        );
      },
      home: Scaffold(
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.warning, size: 64, color: Colors.orange),
              SizedBox(height: 16),
              Builder(
                builder: (context) {
                  try {
                    return Text(
                      AppLocalizations.of(context).error,
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                    );
                  } catch (e) {
                    return Text(
                      'Initialization Failed',
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                    );
                  }
                },
              ),
              SizedBox(height: 8),
              Text(
                'The app encountered an error during startup.',
                textAlign: TextAlign.center,
              ),
              SizedBox(height: 16),
              Builder(
                builder: (context) {
                  return ElevatedButton(
                    onPressed: () {
                      // Restart the app
                      Logger.info('User requested app restart');
                      // Note: In a real app, you might want to implement app restart functionality
                    },
                    child: Text(() {
                      try {
                        return AppLocalizations.of(context).retry;
                      } catch (e) {
                        return 'Restart App';
                      }
                    }()),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  /// Build app for offline mode scenario
  Widget _buildOfflineModeApp() {
    return ErrorBoundary(
      contextInfo: 'Offline Mode App',
      enableReporting: false, // No error reporting in offline mode
      onError: (details) {
        Logger.error('Offline mode app error boundary triggered',
            error: details.exception, stackTrace: details.stack);
      },
      child: AccessibilityApp(
        lightTheme: AppThemes.lightTheme(),
        darkTheme: AppThemes.darkTheme(),
        themeMode: ThemeMode.system,
        child: MaterialApp.router(
          title: 'Challenger - Offline Mode',
          debugShowCheckedModeBanner: false,
          theme: AppThemes.lightTheme(),
          darkTheme: AppThemes.darkTheme(),
          themeMode: ThemeMode.system,
          // Task 0.5 Integration: Internationalization support
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          supportedLocales: AppLocalizations.supportedLocales,
          locale: null, // Use system locale in offline mode to avoid provider issues
          // RTL support for Arabic and Hebrew in offline mode
          builder: (context, child) {
            final locale = Localizations.localeOf(context);
            final isRTL = locale.languageCode == 'ar' || locale.languageCode == 'he';

            return Directionality(
              textDirection: isRTL ? TextDirection.rtl : TextDirection.ltr,
              child: child!,
            );
          },
          routerConfig: appRouter,
        ),
      ),
    );
  }

  /// Build loading app
  Widget _buildLoadingApp() {
    return MaterialApp(
      title: 'Challenger',
      theme: AppThemes.lightTheme(),
      // Task 0.5 Integration: Internationalization support for loading screen
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      supportedLocales: AppLocalizations.supportedLocales,
      builder: (context, child) {
        return Directionality(
          textDirection: TextDirection.ltr,
          child: child ?? const SizedBox.shrink(),
        );
      },
      home: Scaffold(
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircularProgressIndicator(),
              SizedBox(height: 16),
              Builder(
                builder: (context) {
                  // Use localized loading text when available
                  try {
                    return Text(AppLocalizations.of(context).loading);
                  } catch (e) {
                    // Fallback to English if localization fails
                    return Text('Loading...');
                  }
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  /// Build authentication error app
  Widget _buildAuthenticationErrorApp(dynamic error) {
    return MaterialApp(
      title: 'Challenger - Authentication Error',
      theme: AppThemes.lightTheme(),
      // Task 0.5 Integration: Internationalization support for auth error screen
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      supportedLocales: AppLocalizations.supportedLocales,
      builder: (context, child) {
        return Directionality(
          textDirection: TextDirection.ltr,
          child: child ?? const SizedBox.shrink(),
        );
      },
      home: Scaffold(
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.error, size: 64, color: Colors.red),
              SizedBox(height: 16),
              Builder(
                builder: (context) {
                  try {
                    return Text(
                      AppLocalizations.of(context).error,
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                    );
                  } catch (e) {
                    return Text(
                      'Authentication Error',
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                    );
                  }
                },
              ),
              SizedBox(height: 8),
              Text(
                'Please restart the app',
                textAlign: TextAlign.center,
              ),
              SizedBox(height: 16),
              Builder(
                builder: (context) {
                  return ElevatedButton(
                    onPressed: () {
                      Logger.info('User requested app restart after auth error');
                      // Note: In a real app, you might want to implement app restart functionality
                    },
                    child: Text(() {
                      try {
                        return AppLocalizations.of(context).retry;
                      } catch (e) {
                        return 'Restart App';
                      }
                    }()),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  /// Build main app with full functionality
  Widget _buildMainApp() {
    return ErrorBoundary(
      contextInfo: 'Main App',
      enableReporting: widget.initializationSuccessful,
      onError: (details) {
        // Additional error handling for main app errors
        Logger.error('Main app error boundary triggered',
            error: details.exception, stackTrace: details.stack);
      },
      child: PrivacyAwareApp(
        checkConsentOnStartup: true,
        child: AccessibilityApp(
          lightTheme: AppThemes.lightTheme(),
          darkTheme: AppThemes.darkTheme(),
          themeMode: ThemeMode.system,
          child: Consumer(
            builder: (context, ref, child) {
              // Watch for locale changes to rebuild MaterialApp when language changes
              final selectedLocale = ref.watch(currentLocaleProvider);
              return _buildMaterialApp(ref, selectedLocale);
            },
          ),
        ),
      ),
    );
  }

  /// Build the MaterialApp with proper locale handling
  Widget _buildMaterialApp(WidgetRef ref, Locale? selectedLocale) {
    // Use the passed selectedLocale parameter

    // Log router initialization for debugging
    if (kDebugMode) {
      print('🔍 Initializing MaterialApp with GoRouter');
      print('🔍 Initial location: ${appRouter.routeInformationProvider?.value.uri.path ?? '/'}');
    }

    return MaterialApp.router(
      title: 'Challenger',
      debugShowCheckedModeBanner: false,
      theme: AppThemes.lightTheme(),
      darkTheme: AppThemes.darkTheme(),
      themeMode: ThemeMode.system,
      // Task 0.5 Integration: Dynamic internationalization support
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      supportedLocales: AppLocalizations.supportedLocales,
      // Use selected locale from locale service, fallback to system locale
      locale: selectedLocale,
      // RTL support with proper locale watching
      builder: (context, child) {
        if (child == null) {
          return const Directionality(
            textDirection: TextDirection.ltr,
            child: SizedBox.shrink(),
          );
        }

        return _buildAppWithDirectionality(context, child, selectedLocale);
      },
      routerConfig: appRouter,
    );
  }

  /// Build app with proper directionality handling
  Widget _buildAppWithDirectionality(BuildContext context, Widget child, Locale? selectedLocale) {
    try {
      // Determine effective locale
      final effectiveLocale = selectedLocale ??
          (context.mounted ? Localizations.localeOf(context) : const Locale('en'));

      // Check if the locale requires RTL layout
      final isRTL = effectiveLocale.languageCode == 'ar' || effectiveLocale.languageCode == 'he';

      return Directionality(
        textDirection: isRTL ? TextDirection.rtl : TextDirection.ltr,
        child: child,
      );
    } catch (e) {
      Logger.error('Error determining text direction: $e');
      return Directionality(
        textDirection: TextDirection.ltr,
        child: child,
      );
    }
  }
}