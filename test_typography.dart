import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/design_system.dart';
import 'core/typography.dart';
import 'core/accessibility_provider.dart';
import 'core/theme_provider.dart';

class TypographyTestApp extends StatelessWidget {
  const TypographyTestApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ProviderScope(
      child: Consumer(
        builder: (context, ref, child) {
          final theme = ref.watch(themeProvider);

          return MaterialApp(
            title: 'Typography Test',
            theme: theme,
            home: const TypographyTestScreen(),
          );
        },
      ),
    );
  }
}

class TypographyTestScreen extends ConsumerWidget {
  const TypographyTestScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Custom Fonts Test',
          style: AppTypography.headlineMedium(
            color: Theme.of(context).colorScheme.onSurface,
          ),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // ClashDisplay examples
            Text(
              'ClashDisplay Font (Headers)',
              style: AppTypography.titleLarge(
                color: Theme.of(context).colorScheme.primary,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'Display Large',
              style: AppTypography.displayLarge(
                color: Theme.of(context).colorScheme.onSurface,
              ),
            ),
            Text(
              'Headline Medium',
              style: AppTypography.headlineMedium(
                color: Theme.of(context).colorScheme.onSurface,
              ),
            ),
            const SizedBox(height: 32),

            // Satoshi examples
            Text(
              'Satoshi Font (Body Text)',
              style: AppTypography.titleLarge(
                color: Theme.of(context).colorScheme.primary,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'This is body large text using the Satoshi font. It should be highly readable and comfortable for extended reading sessions.',
              style: AppTypography.bodyLarge(
                color: Theme.of(context).colorScheme.onSurface,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'This is body medium text, slightly smaller but still very readable.',
              style: AppTypography.bodyMedium(
                color: Theme.of(context).colorScheme.onSurface,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'This is body small text for captions and metadata.',
              style: AppTypography.bodySmall(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
            ),
            const SizedBox(height: 32),

            // Accessibility controls
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Accessibility Controls',
                      style: AppTypography.titleMedium(
                        color: Theme.of(context).colorScheme.onSurface,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Consumer(
                      builder: (context, ref, child) {
                        final accessibilityState =
                            ref.watch(accessibilityProvider);
                        final notifier =
                            ref.read(accessibilityProvider.notifier);

                        return Column(
                          children: [
                            SwitchListTile(
                              title: Text(
                                'High Contrast',
                                style: AppTypography.bodyLarge(
                                  color:
                                      Theme.of(context).colorScheme.onSurface,
                                ),
                              ),
                              value: accessibilityState.isHighContrastEnabled,
                              onChanged: (_) => notifier.toggleHighContrast(),
                            ),
                            const Text('Text Scale Factor'),
                            Slider(
                              value: accessibilityState.textScaleFactor,
                              min: 0.8,
                              max: 2.0,
                              divisions: 12,
                              label:
                                  '${(accessibilityState.textScaleFactor * 100).round()}%',
                              onChanged: (value) =>
                                  notifier.setTextScaleFactor(value),
                            ),
                          ],
                        );
                      },
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

void main() {
  runApp(const TypographyTestApp());
}
