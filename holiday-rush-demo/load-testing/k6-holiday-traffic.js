import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics to track
const errorRate = new Rate('errors');
const cartFailures = new Rate('cart_failures');
const checkoutFailures = new Rate('checkout_failures');

// Load testing configuration for holiday traffic spikes
export let options = {
  scenarios: {
    // Black Friday / Cyber Monday traffic spike
    holiday_rush_peak: {
      executor: 'ramping-vus',
      startVUs: 10,
      stages: [
        // Normal morning traffic
        { duration: '2m', target: 50 },
        
        // Pre-holiday rush building up
        { duration: '5m', target: 200 },
        
        // Holiday rush hour peak (Black Friday 12-2 PM)
        { duration: '10m', target: 1000 },
        
        // Sustained high traffic during shopping hours
        { duration: '15m', target: 800 },
        
        // Evening traffic tapering off
        { duration: '8m', target: 400 },
        
        // Late night traffic
        { duration: '5m', target: 100 },
        
        // Return to baseline
        { duration: '5m', target: 50 },
      ],
    },
    
    // Sudden traffic spike simulation (viral social media post, flash sale)
    viral_traffic_spike: {
      executor: 'ramping-vus',
      startTime: '20m',
      startVUs: 50,
      stages: [
        // Sudden viral spike
        { duration: '30s', target: 2000 },
        
        // Sustained viral traffic
        { duration: '3m', target: 1500 },
        
        // Gradual decline
        { duration: '5m', target: 500 },
        
        // Back to normal
        { duration: '2m', target: 50 },
      ],
    },
    
    // International traffic (different time zones joining)
    global_holiday_traffic: {
      executor: 'constant-vus',
      vus: 300,
      duration: '20m',
      startTime: '10m',
    }
  },
  
  thresholds: {
    // Performance thresholds that should trigger alerts
    http_req_duration: ['p(95)<2000'], // 95% of requests should be under 2s
    http_req_failed: ['rate<0.1'], // Error rate should be less than 10%
    errors: ['rate<0.15'], // Custom error rate
    cart_failures: ['rate<0.2'], // Cart failures should be under 20%
    checkout_failures: ['rate<0.25'], // Checkout failures should be under 25%
  }
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Simulate realistic user behavior during holiday shopping
export default function() {
  const userScenario = Math.random();
  
  if (userScenario < 0.4) {
    // 40% - Browse and search for products
    browseProducts();
  } else if (userScenario < 0.7) {
    // 30% - Add items to cart but don't checkout (cart abandonment)
    addToCartScenario();
  } else if (userScenario < 0.9) {
    // 20% - Complete full checkout process
    fullCheckoutScenario();
  } else {
    // 10% - Heavy search users (causes memory leaks)
    heavySearchScenario();
  }
  
  // Realistic delay between actions
  sleep(Math.random() * 3 + 1);
}

function browseProducts() {
  // Load homepage
  let response = http.get(`${BASE_URL}/`);
  check(response, {
    'homepage loads': (r) => r.status === 200,
  }) || errorRate.add(1);
  
  sleep(1);
  
  // Browse products page
  response = http.get(`${BASE_URL}/products`);
  check(response, {
    'products page loads': (r) => r.status === 200,
  }) || errorRate.add(1);
  
  sleep(1);
  
  // API call to get products (triggers slow API simulation)
  response = http.get(`${BASE_URL}/api/products?category=clothing&limit=12`);
  check(response, {
    'products API responds': (r) => r.status === 200,
    'API response time acceptable': (r) => r.timings.duration < 5000,
  }) || errorRate.add(1);
}

function addToCartScenario() {
  browseProducts();
  
  // Simulate multiple add to cart attempts (some will fail due to our 10% failure rate)
  for (let i = 0; i < Math.floor(Math.random() * 5) + 1; i++) {
    const response = http.post(`${BASE_URL}/api/cart`, JSON.stringify({
      productId: `product-${Math.floor(Math.random() * 20) + 1}`,
      quantity: Math.floor(Math.random() * 3) + 1
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
    const cartSuccess = check(response, {
      'add to cart succeeds': (r) => r.status === 200,
    });
    
    if (!cartSuccess) {
      cartFailures.add(1);
    }
    
    sleep(0.5);
  }
  
  // Visit cart page
  http.get(`${BASE_URL}/cart`);
  sleep(2);
}

function fullCheckoutScenario() {
  addToCartScenario();
  
  // Proceed to checkout
  let response = http.get(`${BASE_URL}/checkout`);
  check(response, {
    'checkout page loads': (r) => r.status === 200,
  }) || errorRate.add(1);
  
  sleep(2);
  
  // Submit checkout (this will hit our race condition and payment failure simulations)
  const checkoutData = {
    cart: [
      {
        id: `product-${Math.floor(Math.random() * 20) + 1}`,
        name: 'Holiday Product',
        price: 29.99,
        quantity: 1
      }
    ],
    shippingInfo: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      address: '123 Holiday St',
      city: 'Christmas',
      state: 'CA',
      zipCode: '12345',
      country: 'US'
    },
    paymentInfo: {
      cardNumber: '4111111111111111',
      expiryMonth: '12',
      expiryYear: '2025',
      cvv: '123',
      nameOnCard: 'John Doe',
      sameAsShipping: true
    }
  };
  
  response = http.post(`${BASE_URL}/api/checkout`, JSON.stringify(checkoutData), {
    headers: { 'Content-Type': 'application/json' }
  });
  
  const checkoutSuccess = check(response, {
    'checkout completes': (r) => r.status === 200,
    'checkout not inventory race condition': (r) => r.status !== 409,
    'checkout not payment failure': (r) => r.status !== 402,
  });
  
  if (!checkoutSuccess) {
    checkoutFailures.add(1);
  }
}

function heavySearchScenario() {
  // This scenario triggers memory leaks by performing many searches
  const searchTerms = [
    'sweater', 'ornament', 'candle', 'gift', 'holiday', 
    'winter', 'christmas', 'decoration', 'warm', 'festive'
  ];
  
  for (let i = 0; i < Math.floor(Math.random() * 10) + 5; i++) {
    const searchTerm = searchTerms[Math.floor(Math.random() * searchTerms.length)];
    
    const response = http.get(`${BASE_URL}/api/products?search=${searchTerm}&limit=20`);
    check(response, {
      'search API responds': (r) => r.status === 200,
    }) || errorRate.add(1);
    
    sleep(0.3); // Quick searches to accumulate memory faster
  }
}

// Cleanup function
export function teardown(data) {
  console.log('Load test completed');
  console.log(`Total errors: ${data.errors || 0}`);
  console.log(`Cart failures: ${data.cart_failures || 0}`);
  console.log(`Checkout failures: ${data.checkout_failures || 0}`);
}