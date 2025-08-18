# Testing Walkthrough for Holiday Ecommerce Article

This document contains step-by-step testing instructions for each section implementation.

## Section 1: Critical Flow Monitoring

### Overview
This section tests the enhanced checkout flow monitoring implementation that demonstrates real-time transaction tracking, error detection, and performance monitoring during the checkout process.

### Prerequisites
1. **Start the application**: Run `npm run dev` in the holiday-rush-demo directory
2. **Open Sentry dashboard**: Log into your Sentry project to monitor incoming events
3. **Prepare test data**: Have some test credit card information ready (use 4111111111111111 for testing)

### Test Scenarios

#### Scenario 1: Successful Checkout Flow
**Purpose**: Demonstrate complete checkout transaction monitoring with performance spans

**Steps**:
1. Navigate to http://localhost:3000
2. Add 2-3 items to cart from the homepage
3. Go to Products page (/products) and add 2 more items
4. Navigate to Cart page (/cart) and verify items
5. Click "Proceed to Checkout"
6. Fill out shipping information:
   - First Name: John
   - Last Name: Doe
   - Email: john.doe@example.com
   - Address: 123 Main St
   - City: San Francisco
   - State: CA
   - ZIP: 94105
7. Click "Continue to Payment"
8. Fill out payment information:
   - Card Number: 4111 1111 1111 1111
   - Expiry: 12/25
   - CVV: 123
   - Name: John Doe
9. Click "Review Order"
10. Click "Place Order"

**Expected Sentry Results**:
- **Transaction**: `checkout-transaction` with spans for:
  - `calculate-totals` (showing order calculation metrics)
  - `payment-processing` (showing payment delay simulation)
  - `create-order` (showing order creation)
- **Context Data**: 
  - Checkout context with cart size, coupon usage, session ID
  - Order calculation context with subtotal, item count
  - Payment processing context with amount and card info
- **Breadcrumbs**: 
  - "Checkout initiated" from frontend
  - "Checkout completed successfully" from both frontend and backend

**Screenshot Opportunities**:
1. **Performance monitoring dashboard**: Show checkout transaction with all spans and timing
2. **Transaction details**: Drill down into checkout transaction showing span breakdown
3. **Breadcrumbs timeline**: Show checkout flow breadcrumbs with context data

#### Scenario 2: Checkout with Invalid Coupon
**Purpose**: Demonstrate error tracking for business logic failures

**Steps**:
1. Add items to cart
2. Navigate to checkout and fill shipping info  
3. In the order summary sidebar, try to apply coupon code "INVALID20"
4. Observe the error handling

**Expected Sentry Results**:
- **Breadcrumb**: "Invalid coupon code attempted" with warning level
- **Context**: Coupon validation context showing failed validation
- **Error Response**: 400 status with coupon error

**Screenshot Opportunities**:
1. **Breadcrumbs view**: Show invalid coupon attempt with context data
2. **Context tabs**: Show coupon validation context with invalid code

#### Scenario 3: Payment Processing Failure (5% chance)
**Purpose**: Demonstrate payment failure monitoring

**Steps**:
1. Complete checkout flow multiple times until payment fails (5% failure rate)
2. When payment fails, observe error handling

**Expected Sentry Results**:
- **Breadcrumb**: "Payment processing failed" with error level
- **Error Response**: 402 status with payment failure message
- **Context**: Payment processing context with amount and card details

**Screenshot Opportunities**:
1. **Error tracking**: Show payment failure with context
2. **Performance impact**: Show how payment failures affect checkout metrics

#### Scenario 4: Server Error Simulation
**Purpose**: Demonstrate server-side error monitoring

**Steps**:
1. Temporarily modify the checkout API to throw an error (add `throw new Error('Test error')` after line 52)
2. Attempt checkout
3. Restore the code

**Expected Sentry Results**:
- **Exception**: Captured server error with full stack trace
- **Tags**: `error_section: checkout`, `operation: order_creation`
- **Context**: All checkout contexts preserved

**Screenshot Opportunities**:
1. **Error details**: Show full exception with stack trace
2. **Error context**: Show all captured context data
3. **Error tags**: Show how errors are categorized

### Performance Metrics to Monitor

1. **Checkout Transaction Duration**: Total time for complete checkout
2. **Payment Processing Time**: Simulated payment delay (should be ~1.5 seconds)
3. **Order Creation Time**: Time to generate and store order
4. **Error Rate**: Percentage of failed checkout attempts
5. **Average Cart Value**: Metrics from successful orders

### Alert Configuration Testing

**Set up these alerts in Sentry**:
1. **High Error Rate**: >5% checkout errors in 5 minutes
2. **Slow Checkout**: >95th percentile checkout time exceeds 10 seconds
3. **Payment Failures**: >3 payment failures in 1 minute

**Test by**:
- Running multiple checkouts to trigger performance alerts
- Simulating payment failures to trigger error rate alerts
- Monitoring alert notifications

### Key Screenshots for Article

1. **Checkout Flow Performance Dashboard**
   - Caption: "Sentry performance dashboard showing checkout flow transaction traces with 95th percentile response times during high traffic"
   - Shows: Transaction list with checkout transactions, timing data, throughput metrics

2. **Distributed Trace View** 
   - Caption: "Distributed trace view showing a successful checkout transaction, with spans highlighted for cart validation, payment processing, and order creation steps"
   - Shows: Detailed span breakdown with timing and context data

3. **Alert Configuration Dashboard**
   - Caption: "Sentry alert configuration showing metric alerts for checkout flow with different thresholds for peak vs off-peak hours"
   - Shows: Alert rules setup with conditions and notification channels

### Notes for Screenshot Capture

- **Timing**: Run tests during different times to show various performance patterns
- **Volume**: Create multiple transactions to show meaningful data in dashboards
- **Context**: Ensure all context data is properly captured and visible
- **Errors**: Include both expected errors (invalid coupons) and unexpected errors (server failures)

This testing approach demonstrates the comprehensive monitoring setup described in the article section, providing concrete evidence of how critical flow monitoring helps catch issues before they impact users.

## Section 2: Performance Under Pressure

### Overview
This section tests the performance monitoring implementation that demonstrates how applications behave under pressure, including database bottlenecks, memory-intensive operations, third-party service timeouts, and realistic holiday shopping scenarios.

### Prerequisites
1. **Start the application**: Run `npm run dev` in the holiday-rush-demo directory
2. **Open Sentry Performance dashboard**: Navigate to Performance section in your Sentry project
3. **Browser Developer Tools**: Open Network and Performance tabs to observe client-side metrics
4. **Multiple browser tabs**: Prepare to simulate concurrent user traffic

### Test Scenarios

#### Scenario 1: Product Search Performance Under Load
**Purpose**: Demonstrate database query performance degradation and client-side filtering bottlenecks

**Steps**:
1. Navigate to http://localhost:3000/products
2. Perform several rapid searches:
   - Search for "winter" (wait for results)
   - Search for "holiday" (wait for results)
   - Search for "sweater" (wait for results)
   - Clear search and repeat 5-10 times rapidly
3. Change categories rapidly: All → Clothing → Decorations → Home → All
4. Change sorting options rapidly: Featured → Price Low to High → Price High to Low → Name A-Z
5. Observe browser console for slow search warnings

**Expected Sentry Results**:
- **Transaction**: `GET /api/products` with increasing response times
- **Spans**:
  - `db.products.search` showing slower query times with repeated searches
  - `db.products.findByCategory` with timing variations
  - `recommendation.calculate` showing memory-intensive processing
- **Client-side spans**:
  - `ProductGrid.filter_and_sort` with performance warnings
  - Individual product image loading spans
- **Breadcrumbs**: Slow search warnings when filtering takes >50ms
- **Measurements**: `product_filtering.duration` and `product_filtering.result_count`

**Screenshot Opportunities**:
1. **Performance waterfall**: Show slow database spans during high traffic with query details and execution times
2. **Client-side performance**: Transaction waterfall showing slow product page load with spans for image loading, database queries, and recommendation processing

#### Scenario 2: Memory-Intensive Operations Simulation
**Purpose**: Demonstrate memory leak detection and performance degradation under sustained load

**Steps**:
1. Open browser developer tools → Performance tab
2. Navigate to http://localhost:3000/api/performance-test?scenario=memory_leak&intensity=3
3. Wait for response, then increase intensity:
   - intensity=5: `/api/performance-test?scenario=memory_leak&intensity=5`
   - intensity=8: `/api/performance-test?scenario=memory_leak&intensity=8`
   - intensity=10: `/api/performance-test?scenario=memory_leak&intensity=10`
4. Monitor server console logs for memory usage warnings
5. Check browser memory usage in Performance tab

**Expected Sentry Results**:
- **Spans**: `memory.intensive_operation` with increasing duration
- **Measurements**: 
  - `memory.heap_used` showing growing memory consumption
  - `memory.heap_total` and `memory.external` metrics
- **Console warnings**: Memory operations taking excessive time
- **Context**: Performance test details with scenario and intensity

**Screenshot Opportunities**:
1. **Memory metrics dashboard**: Show memory usage patterns with heap allocation over time
2. **Performance span details**: Display memory-intensive operation spans with execution times and memory measurements

#### Scenario 3: Third-Party Service Timeout Simulation
**Purpose**: Demonstrate how external service degradation affects overall performance

**Steps**:
1. Test different timeout scenarios:
   - `/api/performance-test?scenario=third_party_timeout&intensity=2` (low timeout chance)
   - `/api/performance-test?scenario=third_party_timeout&intensity=5` (medium timeout chance) 
   - `/api/performance-test?scenario=third_party_timeout&intensity=8` (high timeout chance)
2. Refresh the products page multiple times while timeouts are occurring
3. Navigate to individual product pages to trigger inventory service calls

**Expected Sentry Results**:
- **Spans**: `http.client.*` for payment-gateway, inventory-service, shipping-calculator, fraud-detection
- **Errors**: Service timeout exceptions with specific service names
- **Response time distribution**: Normal vs timeout response times
- **Error breadcrumbs**: Service unavailability warnings

**Screenshot Opportunities**:
1. **External service monitoring**: Performance dashboard showing response time distributions and error rates for payment gateway and inventory API calls
2. **Timeout error details**: Exception details for third-party service timeouts with timing information

#### Scenario 4: Realistic Holiday Rush Simulation
**Purpose**: Demonstrate comprehensive performance monitoring during peak shopping scenarios

**Steps**:
1. Open multiple browser tabs (8-10 tabs)
2. In each tab, navigate to the performance test endpoint with holiday rush scenario:
   - `/api/performance-test?scenario=holiday_rush&intensity=4`
3. While tests are running, use the main application:
   - Browse products
   - Add items to cart
   - Search for products
   - Navigate between pages
4. Run increasingly intense holiday rush simulations:
   - intensity=6, then intensity=8, then intensity=10

**Expected Sentry Results**:
- **Transaction**: `holiday_rush.simulation` with multiple concurrent operations
- **Performance degradation**: Visible slowdown in regular application operations
- **Measurements**:
  - `holiday_rush.concurrent_users` (simulated user count)
  - `holiday_rush.cart_operations_per_second`
  - `holiday_rush.search_queries_per_second`
- **Error patterns**: Increased timeout rates and slower response times
- **Resource utilization**: Combined memory, CPU, and network stress indicators

**Screenshot Opportunities**:
1. **Holiday rush performance dashboard**: Overview showing multiple performance metrics degrading during simulated peak traffic
2. **Concurrent operation breakdown**: Span view showing overlapping database, memory, CPU, and network operations during peak load

#### Scenario 5: Database Query Performance Degradation
**Purpose**: Demonstrate progressive database performance issues under load

**Steps**:
1. Start with normal product browsing to establish baseline
2. Gradually increase database load:
   - `/api/performance-test?scenario=slow_database&intensity=2`
   - Browse products normally
   - `/api/performance-test?scenario=slow_database&intensity=5`
   - Try product searches
   - `/api/performance-test?scenario=slow_database&intensity=8`
   - Navigate product categories
3. Monitor how normal application features become slower

**Expected Sentry Results**:
- **Progressive slowdown**: `db.*` spans showing exponentially increasing response times
- **Query timeout errors**: Database connection timeouts when intensity >5
- **Performance alerts**: Slow query warnings when database operations exceed thresholds
- **User impact**: Normal application operations becoming noticeably slower

**Screenshot Opportunities**:
1. **Database performance trends**: Charts showing query response times increasing with load
2. **Performance bottleneck identification**: Span details highlighting specific slow database operations

### Performance Metrics to Monitor

1. **API Response Times**: Track `/api/products` response time degradation
2. **Database Query Duration**: Monitor individual database operation timing
3. **Memory Usage Patterns**: Heap allocation and garbage collection metrics
4. **Third-Party Service Response Times**: External dependency performance
5. **Client-Side Rendering Performance**: Component render times and image loading
6. **Concurrent Request Handling**: Application performance under multiple requests

### Alert Configuration for Performance Testing

**Set up these performance alerts in Sentry**:
1. **Slow Database Queries**: Database operations >2 seconds
2. **High Memory Usage**: Heap usage >75% of available memory
3. **Third-Party Service Degradation**: External service response time >5 seconds
4. **Application Response Time**: 95th percentile response time >3 seconds
5. **High Error Rate**: Error rate >10% for performance-critical endpoints

**Test alerts by**:
- Running high-intensity performance tests
- Monitoring alert notifications and escalation
- Verifying alert recovery when load decreases

### Key Screenshots for Article

1. **Database Performance Under Load**
   - Caption: "Sentry Performance page showing slow database spans during high traffic, with query details and execution times for product search operations"
   - Shows: Database span timeline with increasing response times and query details

2. **Memory-Intensive Operation Tracking**  
   - Caption: "Sentry transaction waterfall showing a slow product page load with highlighted spans for image loading, database queries, and recommendation engine processing"
   - Shows: Span breakdown highlighting memory allocation patterns and processing bottlenecks

3. **Third-Party Service Performance Dashboard**
   - Caption: "Performance monitoring dashboard showing external service calls with response time distributions and error rates for payment gateway and inventory API calls"
   - Shows: Service dependency monitoring with timeout patterns and availability metrics

4. **Holiday Rush Simulation Results**
   - Caption: "Comprehensive performance dashboard during simulated Black Friday traffic showing multiple bottlenecks and resource constraints"
   - Shows: Overall system performance during peak load with multiple concurrent issues

### Notes for Screenshot Capture

- **Progressive load testing**: Start with low intensity and gradually increase to show performance degradation
- **Realistic scenarios**: Combine multiple performance stressors to simulate actual holiday shopping conditions
- **Before/after comparisons**: Capture baseline performance and degraded performance side-by-side
- **Error correlation**: Show how performance issues lead to user-facing errors
- **Recovery patterns**: Demonstrate how metrics improve when load decreases

This testing approach demonstrates the performance monitoring capabilities described in the article, showing how to identify bottlenecks before they cascade into system failures during peak traffic periods.

## Section 3: Page Speed Optimization
[Testing walkthrough will be written by Claude CLI session]

## Section 4: Smart Alerting
[Testing walkthrough will be written by Claude CLI session]

## Section 5: User Experience Issues
[Testing walkthrough will be written by Claude CLI session]

## Section 6: Error Prevention
[Testing walkthrough will be written by Claude CLI session]