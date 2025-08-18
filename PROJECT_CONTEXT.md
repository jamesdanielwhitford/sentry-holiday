# Holiday Ecommerce Article Project Context

## Project Overview
**Goal**: Create a comprehensive article "Holiday Ecommerce Checklist: A Developer's Survival Guide" (2500+ words) for Sentry using a toy ecommerce app to demonstrate monitoring capabilities.

**Writer**: James  
**Client**: Sentry  
**Deadline**: Monday, 18 August  
**Brief Location**: `article-stuff/brief.md`  
**Article Skeleton**: `skeleton.md`

## Current Status
- ✅ Toy ecommerce app created with Sentry configured
- ⏳ Ready for section-by-section implementation

## Work Structure
Each Claude CLI session tackles ONE section (the first "Not Started" section) with these deliverables:

### STEP 1: Research & Article Writing (WRITE FIRST)
- **MUST READ**: Brief (`article-stuff/brief.md`), skeleton (`skeleton.md`), and ALL writing rules in `article-stuff/writing-rules/`
- Research using provided links + additional Sentry documentation
- **UPDATE FILE**: Write your section content in `article.md` (max 400 words)
- Follow the specific angle described in skeleton.md for your section
- Focus on developer education, not code implementation
- Include placeholder screenshot references with captions describing what will be shown in Sentry UI
- Use target keywords: "ecommerce holiday readiness", "holiday ecommerce"
- Follow ALL writing rules from `article-stuff/writing-rules/` folder

### STEP 2: Code Implementation (THEN CODE)  
- Implement code changes in the toy ecommerce app to support the article content
- Ensure code will generate the Sentry UI results referenced in the article
- Code must be testable to produce actual screenshots for the placeholders you wrote

### STEP 3: Testing Walkthrough Document (SEPARATE DOCUMENT)
- **UPDATE FILE**: Write detailed testing instructions in `testing-walkthrough.md` 
- Create step-by-step instructions for testing the code changes
- Explain how to reproduce scenarios that show up in Sentry UI  
- Specify exactly where/how to capture screenshots and what they should show
- Explain why each screenshot is valuable for readers
- Include any setup steps, test data needed, or specific user actions required

## Section Status Tracker

### 1. Critical Flow Monitoring
- **Status**: ✅ Completed
- **Skeleton Angle**: Set up real-time monitoring for critical flows—especially checkout and payment. Track errors and performance across every transaction. Get alerts before users complain.
- **Research Links**: 
  - https://blog.sentry.io/monitoring-and-debugging-a-checkout-flow-in-flask-and-react/
- **Article Section**: ✅ Written (400 words in article.md)
- **Code Implementation**: ✅ Implemented
  - Enhanced checkout API route with comprehensive Sentry monitoring
  - Added transaction tracking with context and breadcrumbs
  - Implemented error capture for payment failures and server errors
  - Enhanced frontend checkout form with monitoring and error handling
- **Testing Walkthrough**: ✅ Created (detailed instructions in testing-walkthrough.md)

### 2. Performance Under Pressure
- **Status**: ✅ Completed
- **Skeleton Angle**: Observe how your app behaves under pressure. Use Performance Monitoring to catch bottlenecks.
- **Research Links**:
  - https://sentry.io/solutions/sentry-for-ecommerce/
- **Article Section**: ✅ Written (400 words in article.md)
- **Code Implementation**: ✅ Implemented
  - Enhanced products API with simulated database bottlenecks and third-party service timeouts
  - Added memory-intensive recommendation engine simulation
  - Implemented client-side performance monitoring in ProductGrid component
  - Created comprehensive performance testing API endpoint with multiple load scenarios
  - Added performance span tracking for database queries, third-party services, and memory operations
- **Testing Walkthrough**: ✅ Created (detailed instructions in testing-walkthrough.md)

### 3. Page Speed Optimization
- **Status**: ✅ Completed
- **Skeleton Angle**: Slow pages cost sales. Optimize key web and mobile vitals. Monitor metrics like LCP and TTFB, and trace performance issues down to the slow span or API call.
- **Research Links**:
  - https://blog.sentry.io/how-i-fixed-my-brutal-ttfb/
- **Article Section**: ✅ Written (400 words in article.md)
- **Code Implementation**: ✅ Implemented
  - Created page speed test API endpoint with TTFB, LCP, and CLS simulation scenarios
  - Built PageSpeedMonitor component with real-time Web Vitals tracking
  - Enhanced homepage and products page with performance monitoring
  - Added image loading optimization with priority loading and blur placeholders
  - Integrated web-vitals library for automatic Core Web Vitals measurement
  - Added performance scoring system and alert thresholds
- **Testing Walkthrough**: ✅ Created (comprehensive testing scenarios in testing-walkthrough.md)

### 4. Smart Alerting
- **Status**: ✅ Completed
- **Skeleton Angle**: Reduce noise and alert on what matters. Customize alert rules, group similar issues, and route critical alerts where your team actually sees them.
- **Research Links**:
  - https://docs.sentry.io/product/alerts/
- **Article Section**: ✅ Written (400 words in article.md)
- **Code Implementation**: ✅ Implemented
  - Created Smart Alerting test API endpoint with multiple error scenarios
  - Built SmartAlertingDemo React component with interactive error testing
  - Added smart-alerting demo page with comprehensive scenario testing
  - Implemented intelligent error grouping, dynamic thresholds, and impact-based routing
  - Enhanced Header navigation to include Smart Alerting demo access
- **Testing Walkthrough**: ✅ Created (comprehensive testing scenarios in testing-walkthrough.md)

### 5. User Experience Issues
- **Status**: ✅ Completed
- **Skeleton Angle**: Abandoned carts? Glitchy UI? Reproduce user sessions without asking for a screen recording. Session Replay gives you the "before it broke" view—clicks, hovers, rage clicks, all in context. Use User Feedback to get feedback about what to improve directly from users.
- **Research Links**:
  - https://sentry.io/product/session-replay/
- **Article Section**: ✅ Written (400 words in article.md)
- **Code Implementation**: ✅ Implemented
  - Enhanced client-side Sentry configuration with Session Replay and User Feedback integrations
  - Created UserExperienceDemo React component with interactive UX issue scenarios
  - Built comprehensive User Experience test API endpoint with multiple UX scenarios
  - Added user experience demo page with layout shift, rage clicks, form abandonment, and slow loading tests
  - Enhanced checkout form with checkout abandonment testing capability
  - Integrated User Feedback widget with screenshot capability across all pages
- **Testing Walkthrough**: ✅ Created (comprehensive testing scenarios in testing-walkthrough.md)

### 6. Error Prevention
- **Status**: ✅ Completed
- **Skeleton Angle**: Ship fewer errors to production in the first place. Get automatic error warnings and get AI-generated PR reviews and unit tests to de-risk your release.
- **Research Links**:
  - https://blog.sentry.io/ai-test-generation-and-pr-review-in-sentry-now-in-open-beta/
- **Article Section**: ✅ Written (400 words in article.md)
- **Code Implementation**: ✅ Implemented
  - Created comprehensive Error Prevention test API endpoint with 6 different AI analysis scenarios
  - Built ErrorPreventionDemo React component with interactive analysis testing interface
  - Added error prevention page with full navigation integration
  - Implemented realistic AI code review, test generation, and risk analysis simulations
  - Enhanced Header navigation to include Error Prevention demo access
- **Testing Walkthrough**: ✅ Created (comprehensive testing scenarios in testing-walkthrough.md)

## Writing Guidelines & Requirements

### Article Section Requirements (per section, max 400 words)
- Research Sentry docs/articles using skeleton.md links + additional research
- Write with the specific angle described in skeleton.md for that section
- Focus on developer education, not code implementation details
- Include placeholder references to screenshots with captions describing what will be shown in Sentry UI
- Follow brief's writing rules and target keywords
- Use variations of: "ecommerce holiday readiness", "holiday ecommerce"

### Code Implementation Requirements
- Make changes to the toy ecommerce app that demonstrate the concepts in the article
- Ensure code changes will produce the Sentry UI results referenced in the writing
- Code should be testable to generate actual screenshots for the article

### Testing Walkthrough Requirements
- Step-by-step instructions to test the code changes
- How to reproduce scenarios that will show up in Sentry UI
- Specific guidance on where/how to capture needed screenshots
- Explanation of what each screenshot should show and why it's valuable

## Current App Architecture
**Status**: ✅ Documented - Next.js 14 ecommerce app with comprehensive Sentry integration
**Key Components**:
- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Backend**: API routes for cart, checkout, products
- **Monitoring**: Sentry configured for both client and server-side
- **Critical Flows**: Enhanced checkout process with distributed monitoring
- **State Management**: LocalStorage-based cart with real-time updates
**Next Session Should**: Tackle "Page Speed Optimization" section (Section 3)

## Key Files to Update
- **Article Content**: `article.md` (update your section only)
- **Testing Instructions**: `testing-walkthrough.md` (add your section's walkthrough)
- **Project Status**: Update this file (`PROJECT_CONTEXT.md`) as you work

## Research Resources  
- **MUST READ Writing Rules**: `article-stuff/writing-rules/` (all files)
- Brief: `article-stuff/brief.md`
- Skeleton: `skeleton.md`
- Article intro/outro: `article-stuff/article-intro.md` and `article-stuff/article-outro.md`
- Target competitor: https://www.shopify.com/ca/enterprise/blog/holiday-ecommerce-growth
- Sentry internal links to include (from brief)

## Session Handoff Notes
- Current working branch: `sentry-refresh`
- Main branch: `main`
- Git status: Clean

## Next Actions
1. ✅ **Completed**: Critical Flow Monitoring section (Section 1)
2. ✅ **Completed**: Performance Under Pressure section (Section 2)
3. ✅ **Completed**: Page Speed Optimization section (Section 3)
4. ✅ **Completed**: Smart Alerting section (Section 4)
5. ✅ **Completed**: User Experience Issues section (Section 5)
6. ✅ **Completed**: Error Prevention section (Section 6)
7. **Article Status**: All sections complete - ready for final review and publication