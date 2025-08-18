import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'

// Simulate different types of errors with varying impact levels
interface AlertTestScenario {
  type: 'database_timeout' | 'payment_failure' | 'inventory_error' | 'minor_js_error' | 'critical_system_failure'
  userImpact: 'low' | 'medium' | 'high' | 'critical'
  affectedUsers?: number
  errorFrequency?: number
  revenueImpact?: number
}

const SCENARIOS: Record<string, AlertTestScenario> = {
  database_timeout: {
    type: 'database_timeout',
    userImpact: 'high',
    affectedUsers: 500,
    errorFrequency: 15,
    revenueImpact: 2500
  },
  payment_failure: {
    type: 'payment_failure',
    userImpact: 'critical',
    affectedUsers: 1200,
    errorFrequency: 8,
    revenueImpact: 15000
  },
  inventory_error: {
    type: 'inventory_error',
    userImpact: 'medium',
    affectedUsers: 200,
    errorFrequency: 25,
    revenueImpact: 800
  },
  minor_js_error: {
    type: 'minor_js_error',
    userImpact: 'low',
    affectedUsers: 5,
    errorFrequency: 100,
    revenueImpact: 0
  },
  critical_system_failure: {
    type: 'critical_system_failure',
    userImpact: 'critical',
    affectedUsers: 2000,
    errorFrequency: 1,
    revenueImpact: 50000
  }
}

// Simulate user session data for impact calculation
function generateUserSession() {
  return {
    userId: `user_${Math.random().toString(36).substring(2, 15)}`,
    sessionId: `session_${Math.random().toString(36).substring(2, 15)}`,
    cartValue: Math.random() * 500 + 50,
    isHighValueCustomer: Math.random() > 0.8,
    userAgent: 'Mozilla/5.0 (compatible; HolidayBot/1.0)',
    ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
  }
}

function simulateErrorWithImpact(scenario: AlertTestScenario, userSession: any) {
  // Set alert-relevant tags and context
  Sentry.setTag('error_category', scenario.type)
  Sentry.setTag('user_impact', scenario.userImpact)
  Sentry.setTag('alert_priority', scenario.userImpact === 'critical' ? 'immediate' : 'standard')
  Sentry.setTag('team', getResponsibleTeam(scenario.type))
  
  // Set context for smart grouping and routing
  Sentry.setContext('error_impact', {
    affected_users: scenario.affectedUsers,
    error_frequency: scenario.errorFrequency,
    revenue_impact: scenario.revenueImpact,
    user_impact_level: scenario.userImpact
  })
  
  Sentry.setContext('user_session', userSession)
  
  // Add breadcrumbs for better debugging context
  Sentry.addBreadcrumb({
    message: `Error scenario triggered: ${scenario.type}`,
    category: 'smart_alerting_test',
    level: scenario.userImpact === 'critical' ? 'error' : 'info',
    data: {
      scenario_type: scenario.type,
      estimated_impact: scenario.revenueImpact,
      affected_user_count: scenario.affectedUsers
    }
  })
  
  // Set user context for ownership routing
  if (userSession.isHighValueCustomer) {
    Sentry.setTag('customer_tier', 'premium')
    Sentry.setTag('alert_escalation', 'high_priority')
  }
  
  // Generate appropriate error based on scenario
  switch (scenario.type) {
    case 'database_timeout':
      throw new Error(`Database connection timeout: Unable to fetch user data for ${scenario.affectedUsers} concurrent users during holiday traffic spike`)
      
    case 'payment_failure':
      throw new Error(`Payment gateway timeout: Stripe API unresponsive affecting ${scenario.affectedUsers} checkout attempts`)
      
    case 'inventory_error':
      throw new Error(`Inventory service sync failure: Product availability data stale for ${scenario.errorFrequency} products`)
      
    case 'minor_js_error':
      throw new Error('Uncaught TypeError: Cannot read property "addEventListener" of null in newsletter signup widget')
      
    case 'critical_system_failure':
      throw new Error(`Redis cluster failure: Session store unavailable causing widespread authentication issues for ${scenario.affectedUsers} users`)
      
    default:
      throw new Error(`Unknown error scenario: ${scenario.type}`)
  }
}

function getResponsibleTeam(errorType: string): string {
  const teamMapping = {
    database_timeout: 'backend',
    payment_failure: 'payments',
    inventory_error: 'inventory',
    minor_js_error: 'frontend',
    critical_system_failure: 'infrastructure'
  }
  return teamMapping[errorType as keyof typeof teamMapping] || 'general'
}

function shouldTriggerDynamicThreshold(scenario: AlertTestScenario): boolean {
  // Simulate holiday traffic patterns where normal error rates are higher
  const currentHour = new Date().getHours()
  const isHolidayShopping = currentHour >= 9 && currentHour <= 23
  const isBlackFriday = Math.random() > 0.7 // Simulate 30% chance it's peak season
  
  if (isBlackFriday && isHolidayShopping) {
    // During peak holiday traffic, higher error rates might be normal
    const adjustedThreshold = scenario.errorFrequency * 2
    return scenario.errorFrequency > adjustedThreshold
  }
  
  return scenario.errorFrequency > 10
}

export async function POST(request: NextRequest) {
  return Sentry.startSpan(
    { 
      name: 'POST /api/smart-alerting-test',
      attributes: {
        'http.method': 'POST',
        'http.route': '/api/smart-alerting-test',
        'test.type': 'smart_alerting_simulation'
      }
    },
    async () => {
      try {
        const body = await request.json()
        const { scenario: scenarioName, userCount = 1 } = body
        
        if (!scenarioName || !SCENARIOS[scenarioName]) {
          return NextResponse.json(
            { error: 'Invalid scenario. Available: ' + Object.keys(SCENARIOS).join(', ') },
            { status: 400 }
          )
        }
        
        const scenario = SCENARIOS[scenarioName]
        const userSession = generateUserSession()
        
        // Add test metadata for filtering alerts in Sentry
        Sentry.setTag('environment', 'holiday_demo')
        Sentry.setTag('test_type', 'smart_alerting')
        
        // Check if this error should trigger alerts based on dynamic thresholds
        const shouldAlert = shouldTriggerDynamicThreshold(scenario)
        Sentry.setTag('alert_triggered', shouldAlert.toString())
        
        if (!shouldAlert) {
          Sentry.addBreadcrumb({
            message: 'Error below dynamic threshold - no alert triggered',
            category: 'alert_suppression',
            level: 'info',
            data: {
              scenario: scenarioName,
              reason: 'below_holiday_traffic_threshold'
            }
          })
        }
        
        // Simulate grouped errors (multiple similar errors from the same root cause)
        const errorGroup = `${scenario.type}_${Math.floor(Date.now() / 60000)}` // Group by minute
        Sentry.setTag('error_group', errorGroup)
        Sentry.setTag('error_cluster', `holiday_${scenario.type}`)
        
        // Set fingerprinting for intelligent error grouping
        Sentry.setTag('fingerprint', [
          scenario.type,
          userSession.isHighValueCustomer ? 'premium_user' : 'standard_user',
          scenario.userImpact
        ].join('_'))
        
        try {
          simulateErrorWithImpact(scenario, userSession)
        } catch (error) {
          // Capture the error with all the context we've set up
          const eventId = Sentry.captureException(error)
          
          // Return response with information about what would happen in real alerting
          return NextResponse.json({
            success: true,
            message: 'Smart alerting test executed',
            scenario: scenarioName,
            eventId,
            alertDetails: {
              wouldTriggerAlert: shouldAlert,
              userImpact: scenario.userImpact,
              affectedUsers: scenario.affectedUsers,
              estimatedRevenueImpact: scenario.revenueImpact,
              responsibleTeam: getResponsibleTeam(scenario.type),
              alertDestination: scenario.userImpact === 'critical' ? 'PagerDuty + Slack' : 'Slack',
              groupedWith: `Similar ${scenario.type} errors in the last hour`,
              dynamicThreshold: {
                applied: shouldTriggerDynamicThreshold(scenario),
                reason: 'Holiday traffic patterns detected'
              }
            }
          })
        }
      } catch (error) {
        console.error('Smart alerting test error:', error)
        Sentry.captureException(error)
        return NextResponse.json(
          { error: 'Internal server error during alerting test' },
          { status: 500 }
        )
      }
    }
  )
}

export async function GET(request: NextRequest) {
  // Return available test scenarios and their descriptions
  const scenarios = Object.entries(SCENARIOS).map(([key, scenario]) => ({
    name: key,
    type: scenario.type,
    userImpact: scenario.userImpact,
    affectedUsers: scenario.affectedUsers,
    errorFrequency: scenario.errorFrequency,
    estimatedRevenueImpact: scenario.revenueImpact,
    description: getScenarioDescription(key)
  }))
  
  return NextResponse.json({
    availableScenarios: scenarios,
    usage: {
      endpoint: '/api/smart-alerting-test',
      method: 'POST',
      body: {
        scenario: 'One of: ' + Object.keys(SCENARIOS).join(', '),
        userCount: 'Number of affected users (optional)'
      }
    }
  })
}

function getScenarioDescription(scenario: string): string {
  const descriptions = {
    database_timeout: 'Database connection timeouts affecting product loading during high traffic',
    payment_failure: 'Payment gateway failures blocking checkout completion',
    inventory_error: 'Inventory sync issues causing product availability problems',
    minor_js_error: 'Minor frontend JavaScript errors with minimal user impact',
    critical_system_failure: 'Major infrastructure failures affecting core site functionality'
  }
  return descriptions[scenario as keyof typeof descriptions] || 'Unknown scenario'
}