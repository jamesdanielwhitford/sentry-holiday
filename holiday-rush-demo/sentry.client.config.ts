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
  integrations: [
    Sentry.browserTracingIntegration({
      // Track Web Vitals for ecommerce performance
      enableLongTask: true,
      enableInp: true,
    }),
  ],

  // STEP 4: Session Replay - Will be enabled for UX tracking
  // replaysSessionSampleRate: 1.0, // 100% for demo
  // replaysOnErrorSampleRate: 1.0,
  // integrations: [
  //   Sentry.browserTracingIntegration(),
  //   Sentry.replayIntegration({
  //     maskAllText: false, // Show text for demo
  //     blockAllMedia: false, // Show images for demo
  //   }),
  // ],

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