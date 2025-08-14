// STEP 1: Basic Error Tracking - Uncomment after reading section 1
// import * as Sentry from '@sentry/nextjs';

// Sentry.init({
//   dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
//   environment: process.env.NODE_ENV,

//   // STEP 2: Performance Monitoring - Uncomment after reading section 2
//   // tracesSampleRate: 1.0,
//   // integrations: [
//   //   Sentry.browserTracingIntegration(),
//   // ],

//   // STEP 4: Session Replay - Uncomment after reading section 4
//   // replaysSessionSampleRate: 1.0, // 100% for demo
//   // replaysOnErrorSampleRate: 1.0,
//   // integrations: [
//   //   Sentry.browserTracingIntegration(),
//   //   Sentry.replayIntegration({
//   //     maskAllText: false, // Show text for demo
//   //     blockAllMedia: false, // Show images for demo
//   //   }),
//   // ],

//   // STEP 5: User Feedback - Uncomment after reading section 5
//   // integrations: [
//   //   Sentry.browserTracingIntegration(),
//   //   Sentry.replayIntegration({
//   //     maskAllText: false,
//   //     blockAllMedia: false,
//   //   }),
//   //   Sentry.feedbackIntegration({
//   //     colorScheme: 'auto',
//   //     submitButton: { backgroundColor: '#c41e3a' }, // Holiday red
//   //     formTitle: 'Holiday Shopping Issue Report',
//   //     messagePlaceholder: 'What went wrong with your shopping experience?',
//   //   }),
//   // ],
// });