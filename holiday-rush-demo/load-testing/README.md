# Holiday Rush Load Testing

This directory contains load testing scripts to simulate holiday traffic spikes and demonstrate how Sentry captures performance issues during high load.

## Test Scenarios

### 1. Holiday Traffic Patterns
- **Morning Traffic**: Normal baseline load
- **Pre-Holiday Buildup**: Gradual increase as shoppers start browsing
- **Holiday Rush Peak**: Black Friday/Cyber Monday peak traffic (10-100x normal)
- **Sustained Shopping**: High traffic during shopping hours
- **Evening Decline**: Traffic tapering off
- **Late Night**: Low baseline traffic

### 2. User Behavior Simulation
- **Product Browsers (40%)**: Browse homepage and product listings
- **Cart Users (30%)**: Add items to cart, some abandon
- **Checkout Completers (20%)**: Full purchase flow
- **Heavy Searchers (10%)**: Multiple searches that trigger memory leaks

## Tools

### K6 (Recommended)
More sophisticated scripting with custom metrics and thresholds.

**Installation:**
```bash
# macOS
brew install k6

# Linux
sudo apt-get install k6

# Windows
choco install k6
```

**Run Test:**
```bash
cd load-testing
k6 run k6-holiday-traffic.js
```

**Run with custom configuration:**
```bash
# Test against different environment
BASE_URL=https://your-staging-site.com k6 run k6-holiday-traffic.js

# Run specific scenario only
k6 run --include-system-env-vars k6-holiday-traffic.js
```

### Artillery (Alternative)
Simpler YAML configuration for quick testing.

**Installation:**
```bash
npm install -g artillery
```

**Run Test:**
```bash
cd load-testing
artillery run artillery-config.yml
```

**Generate HTML Report:**
```bash
artillery run artillery-config.yml --output report.json
artillery report report.json
```

## What These Tests Demonstrate

### 1. Performance Monitoring
- **Slow API calls** during traffic spikes (30% chance of 1-4 second delays)
- **Database query slowdowns** (20% chance of 0.5-2.5 second delays) 
- **Web Vitals degradation** under load
- **Transaction spans** showing bottlenecks

### 2. Error Tracking
- **Cart failures** (10% rate) due to service overload
- **Payment failures** (5% rate) during checkout
- **Inventory race conditions** (15-20% rate) when items sell out
- **Newsletter signup failures** (90% rate) due to email service issues

### 3. User Experience Issues
- **Rage clicks** on broken Quick View buttons (80% failure rate)
- **Form abandonment** during checkout errors
- **Session timeouts** during long checkout processes
- **Memory leaks** from accumulated search data

### 4. Holiday-Specific Scenarios
- **Concurrent user conflicts** during checkout
- **Inventory depletion** race conditions
- **Server resource exhaustion** 
- **Third-party service failures** (payment, email)

## Monitoring the Results

### In Sentry
1. **Performance Dashboard**: Watch transaction times increase
2. **Error Dashboard**: See error rates spike during peak load
3. **Session Replay**: View user frustration patterns
4. **Alerts**: Get notified when thresholds are exceeded

### Key Metrics to Watch
- **Apdex Score**: Should drop as response times increase
- **Error Rate**: Should increase during peak load
- **Memory Usage**: Should accumulate due to search memory leaks
- **Checkout Success Rate**: Should decrease due to race conditions

### Expected Sentry Alerts
- Performance degradation alerts when APIs exceed 2 second response times
- Error rate alerts when failures exceed 10%
- Memory leak warnings when search performance degrades
- Inventory race condition errors during checkout

## Realistic Load Targets

### Normal Traffic
- 50-100 concurrent users
- 95% success rate
- Sub-second response times

### Holiday Rush
- 800-1000 concurrent users
- 75-85% success rate (due to simulated failures)
- 2-4 second response times during peaks

### Viral Spike
- 1500-2000 concurrent users
- 60-70% success rate
- 3-5 second response times

## Customizing Tests

### Adjust Failure Rates
Edit the probability values in the application code:
- Cart failures: 10% (line 58 in ProductGrid.tsx)
- Payment failures: 5% (line 129 in checkout/route.ts)
- Inventory race conditions: 15-20% (various files)

### Change Traffic Patterns
Modify the `stages` array in k6-holiday-traffic.js or `phases` in artillery-config.yml to simulate different traffic patterns.

### Add Custom Scenarios
Create new user flows in the scenarios section to test specific user journeys or edge cases.

## Integration with CI/CD

### Performance Regression Testing
```bash
# Add to GitHub Actions or similar
k6 run --threshold http_req_duration=p(95)<2000 k6-holiday-traffic.js
```

### Sentry Release Monitoring
These tests help validate that new releases can handle holiday traffic before going live.

## Troubleshooting

### Common Issues
1. **Connection refused**: Make sure the app is running on localhost:3000
2. **High error rates**: Expected due to simulated failures
3. **Memory warnings**: Intentional memory leaks for demonstration
4. **Slow responses**: Expected during simulated traffic spikes

### Adjusting for Your Environment
- Change `BASE_URL` for different environments
- Adjust user counts based on your server capacity
- Modify failure rates for more realistic scenarios