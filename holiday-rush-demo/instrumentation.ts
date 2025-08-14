// STEP 1: Uncomment after reading "Basic Error Tracking" section
// export async function register() {
//   if (process.env.NEXT_RUNTIME === 'nodejs') {
//     await import('./sentry.server.config');
//   }
//   if (process.env.NEXT_RUNTIME === 'edge') {
//     await import('./sentry.edge.config');
//   }
// }

// STEP 6: Uncomment after reading "AI-Powered Development" section  
// import * as Sentry from '@sentry/nextjs';
// export const onRequestError = Sentry.experimental_captureRequestError;