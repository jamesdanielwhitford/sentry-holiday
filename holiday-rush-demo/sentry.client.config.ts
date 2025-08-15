// STEP 1: Basic Error Tracking - Enabled for holiday rush monitoring
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  
  // Enable debug mode for development
  debug: process.env.NODE_ENV === 'development',
  
  // Track all errors and set a custom release for holiday season
  release: 'holiday-rush@1.0.0',
  
  // Add initial context for holiday shopping
  initialScope: {
    tags: {
      section: 'ecommerce',
      season: 'holiday-rush'
    }
  },

  // STEP 2: Performance Monitoring - Enabled for traffic spike monitoring
  tracesSampleRate: 1.0, // 100% sampling for demo purposes
  // STEP 4: Session Replay - Enabled for UX tracking during holiday rush
  replaysSessionSampleRate: 1.0, // 100% for demo purposes
  replaysOnErrorSampleRate: 1.0, // Always capture replays on errors
  
  integrations: [
    Sentry.browserTracingIntegration({
      // Track Web Vitals for ecommerce performance
      enableLongTask: true,
      enableInp: true,
    }),
    Sentry.replayIntegration({
      // Show content for demo (don't do this in production with sensitive data)
      maskAllText: false,
      blockAllMedia: false,
      // Capture rage clicks and dead clicks automatically
      maskAllInputs: false, // Show form interactions for checkout debugging
      // Sample rate for network requests
      networkDetailAllowUrls: [window.location.origin],
    }),
  ],

  // STEP 5: User Feedback - Will be enabled for customer feedback
  // integrations: [
  //   Sentry.browserTracingIntegration(),
  //   Sentry.replayIntegration({
  //     maskAllText: false,
  //     blockAllMedia: false,
  //   }),
  //   Sentry.feedbackIntegration({
  //     colorScheme: 'auto',
  //     submitButton: { backgroundColor: '#c41e3a' }, // Holiday red
  //     formTitle: 'Holiday Shopping Issue Report',
  //     messagePlaceholder: 'What went wrong with your shopping experience?',
  //   }),
  // ],
});