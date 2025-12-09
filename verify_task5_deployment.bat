@echo off
echo ========================================
echo Task 5 Deployment Verification Script
echo ========================================
echo.

echo Checking Task 5 implementation files...
echo.

REM Check core service files
if exist "lib\core\services\challenge_notification_service.dart" (
    echo ✅ ChallengeNotificationService found
) else (
    echo ❌ ChallengeNotificationService missing
)

if exist "lib\core\services\messaging_service.dart" (
    echo ✅ MessagingService found
) else (
    echo ❌ MessagingService missing
)

if exist "lib\core\services\notification_preferences_service.dart" (
    echo ✅ NotificationPreferencesService found
) else (
    echo ❌ NotificationPreferencesService missing
)

REM Check UI components
if exist "lib\presentation\screens\messages_screen.dart" (
    echo ✅ MessagesScreen found
) else (
    echo ❌ MessagesScreen missing
)

if exist "lib\presentation\screens\notification_settings_screen.dart" (
    echo ✅ NotificationSettingsScreen found
) else (
    echo ❌ NotificationSettingsScreen missing
)

if exist "lib\presentation\widgets\real_time_challenge_updates_widget.dart" (
    echo ✅ RealTimeChallengeUpdatesWidget found
) else (
    echo ❌ RealTimeChallengeUpdatesWidget missing
)

if exist "lib\presentation\widgets\chat_list_item_widget.dart" (
    echo ✅ ChatListItemWidget found
) else (
    echo ❌ ChatListItemWidget missing
)

REM Check data models
if exist "lib\data\models\chat_model.dart" (
    echo ✅ ChatModel found
) else (
    echo ❌ ChatModel missing
)

REM Check Firebase rules
if exist "firestore.rules" (
    echo ✅ Firebase rules file found
    findstr /C:"TASK 5" firestore.rules >nul
    if %errorlevel%==0 (
        echo ✅ Task 5 rules integrated
    ) else (
        echo ❌ Task 5 rules not found in firestore.rules
    )
) else (
    echo ❌ Firebase rules file missing
)

REM Check main.dart integration
if exist "lib\main.dart" (
    echo ✅ main.dart found
    findstr /C:"ChallengeNotificationService" lib\main.dart >nul
    if %errorlevel%==0 (
        echo ✅ Task 5 services integrated in main.dart
    ) else (
        echo ❌ Task 5 services not integrated in main.dart
    )
) else (
    echo ❌ main.dart missing
)

REM Check routes integration
if exist "lib\core\app\routes.dart" (
    echo ✅ routes.dart found
    findstr /C:"notification-settings" lib\core\app\routes.dart >nul
    if %errorlevel%==0 (
        echo ✅ Notification settings route added
    ) else (
        echo ❌ Notification settings route missing
    )
) else (
    echo ❌ routes.dart missing
)

echo.
echo ========================================
echo Deployment Verification Complete
echo ========================================
echo.

echo Next steps:
echo 1. Deploy Firebase rules: firebase deploy --only firestore:rules
echo 2. Test the app with: flutter run
echo 3. Verify messaging functionality
echo 4. Test notification settings
echo 5. Check real-time updates
echo.

echo For detailed implementation info, see:
echo - TASK_5_IMPLEMENTATION_SUMMARY.md
echo - implementation_messaging.rules
echo.

pause