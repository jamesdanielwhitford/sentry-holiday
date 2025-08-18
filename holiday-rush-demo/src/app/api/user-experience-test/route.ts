import { NextRequest, NextResponse } from 'next/server';
import * as Sentry from '@sentry/nextjs';

export async function POST(request: NextRequest) {
  return Sentry.withServerActionInstrumentation(
    'user-experience-test',
    async () => {
      try {
        const { scenario } = await request.json();

        // Add context for User Experience testing
        Sentry.setContext('user_experience_test', {
          scenario,
          timestamp: new Date().toISOString(),
          test_type: 'user_interaction'
        });

        switch (scenario) {
          case 'form_validation_error':
            // Simulate confusing form validation
            Sentry.addBreadcrumb({
              message: 'Form validation failed - unclear error messages',
              category: 'user_experience',
              level: 'warning',
              data: {
                scenario: 'form_validation_error',
                error_type: 'unclear_validation'
              }
            });

            // Simulate form error that confuses users
            await new Promise(resolve => setTimeout(resolve, 1000));
            throw new Error('Email format is invalid but not clearly communicated to user');

          case 'checkout_abandonment':
            // Simulate checkout flow issues
            Sentry.addBreadcrumb({
              message: 'Checkout abandonment scenario triggered',
              category: 'user_experience',
              level: 'info',
              data: {
                scenario: 'checkout_abandonment',
                step: 'payment_processing'
              }
            });

            // Simulate payment gateway timeout
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            Sentry.captureException(new Error('Payment gateway timeout - user likely to abandon cart'), {
              tags: {
                scenario: 'checkout_abandonment',
                user_impact: 'high'
              },
              level: 'warning'
            });

            return NextResponse.json({ 
              error: 'Payment processing timeout',
              message: 'Please try again later'
            }, { status: 408 });

          case 'mobile_layout_issue':
            // Simulate mobile-specific UX problems
            Sentry.addBreadcrumb({
              message: 'Mobile layout issue detected',
              category: 'user_experience',
              level: 'warning',
              data: {
                scenario: 'mobile_layout_issue',
                viewport: 'mobile',
                issue_type: 'button_accessibility'
              }
            });

            // Simulate mobile layout problems
            throw new Error('Mobile buttons too small or overlapping - accessibility issue');

          case 'search_no_results':
            // Simulate poor search experience
            Sentry.addBreadcrumb({
              message: 'Search returned no results - poor user experience',
              category: 'user_experience',
              level: 'info',
              data: {
                scenario: 'search_no_results',
                search_term: 'holiday gifts',
                result_count: 0
              }
            });

            return NextResponse.json({
              results: [],
              message: 'No results found - this frustrates users during holiday shopping'
            });

          case 'slow_image_loading':
            // Simulate slow image loading causing layout shift
            Sentry.addBreadcrumb({
              message: 'Slow image loading causing layout shifts',
              category: 'user_experience',
              level: 'warning',
              data: {
                scenario: 'slow_image_loading',
                load_time: '3000ms',
                layout_shift: true
              }
            });

            // Simulate slow image loading
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            return NextResponse.json({
              images: [
                { url: '/product1.jpg', loaded: true },
                { url: '/product2.jpg', loaded: true }
              ],
              load_time: '3000ms',
              warning: 'Images loaded slowly, may have caused layout shifts'
            });

          case 'rage_click_scenario':
            // Simulate scenario that causes rage clicks
            Sentry.addBreadcrumb({
              message: 'Button appears unresponsive - likely to cause rage clicks',
              category: 'user_experience',
              level: 'warning',
              data: {
                scenario: 'rage_click_scenario',
                element: 'add_to_cart_button',
                response_delay: '3000ms'
              }
            });

            // Simulate unresponsive button
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            return NextResponse.json({
              success: true,
              message: 'Button finally responded after 3 seconds',
              warning: 'Users likely clicked multiple times (rage clicks)'
            });

          default:
            return NextResponse.json({
              error: 'Unknown scenario',
              available_scenarios: [
                'form_validation_error',
                'checkout_abandonment', 
                'mobile_layout_issue',
                'search_no_results',
                'slow_image_loading',
                'rage_click_scenario'
              ]
            }, { status: 400 });
        }

      } catch (error) {
        // Capture user experience related errors
        Sentry.captureException(error, {
          tags: {
            test_type: 'user_experience',
            error_category: 'ux_issue'
          },
          contexts: {
            user_experience: {
              test_scenario: 'API endpoint error',
              expected_behavior: 'Smooth user interaction',
              actual_behavior: 'Error or slow response'
            }
          }
        });

        return NextResponse.json({
          error: 'User experience test error',
          message: error instanceof Error ? error.message : 'Unknown error occurred',
          recommendation: 'This type of error degrades user experience during holiday traffic'
        }, { status: 500 });
      }
    }
  );
}

export async function GET() {
  // Return available test scenarios
  return NextResponse.json({
    message: 'User Experience Test API',
    description: 'Generate various UX scenarios that Session Replay can capture',
    available_scenarios: {
      form_validation_error: 'Simulate confusing form validation messages',
      checkout_abandonment: 'Simulate payment issues that cause cart abandonment',
      mobile_layout_issue: 'Simulate mobile-specific layout problems',
      search_no_results: 'Simulate poor search experience with no results',
      slow_image_loading: 'Simulate images loading slowly and causing layout shifts',
      rage_click_scenario: 'Simulate unresponsive buttons that cause rage clicks'
    },
    usage: 'POST to this endpoint with { "scenario": "scenario_name" }',
    integration: 'Works with Session Replay and User Feedback widget'
  });
}