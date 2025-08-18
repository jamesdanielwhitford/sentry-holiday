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
[Testing walkthrough will be written by Claude CLI session]

## Section 3: Page Speed Optimization
[Testing walkthrough will be written by Claude CLI session]

## Section 4: Smart Alerting
[Testing walkthrough will be written by Claude CLI session]

## Section 5: User Experience Issues
[Testing walkthrough will be written by Claude CLI session]

## Section 6: Error Prevention
[Testing walkthrough will be written by Claude CLI session]