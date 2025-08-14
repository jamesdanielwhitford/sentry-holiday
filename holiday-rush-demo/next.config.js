// STEP 1: Basic Error Tracking - Uncomment after reading section 1
// const { withSentryConfig } = require('@sentry/nextjs');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Basic Next.js config
  images: {
    domains: ['placeholder.com', 'images.unsplash.com'],
  },
};

// STEP 1: Uncomment these lines after reading section 1
// module.exports = withSentryConfig(nextConfig, {
//   org: process.env.SENTRY_ORG,
//   project: process.env.SENTRY_PROJECT,
//   authToken: process.env.SENTRY_AUTH_TOKEN,
//   silent: true,
//   widenClientFileUpload: true,
// });

// STEP 1: Comment out this line after uncommenting above
module.exports = nextConfig;