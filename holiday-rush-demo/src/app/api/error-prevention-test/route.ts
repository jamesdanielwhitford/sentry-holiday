import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'

interface PreventionScenario {
  name: string
  type: 'code_review' | 'test_generation' | 'risk_analysis'
  codeChangeType: string
  riskLevel: string
  potentialImpact: string
  affectedFeatures: string[]
  description: string
}

interface PreventionResult {
  success: boolean
  scenario: string
  eventId: string
  preventionDetails: {
    analysisType: string
    riskLevel: string
    issuesFound: number
    testsGenerated: number
    codeReviewScore: number
    recommendations: string[]
    wouldBlockDeployment: boolean
    confidenceScore: number
  }
}

const availableScenarios: PreventionScenario[] = [
  {
    name: 'checkout_edge_cases',
    type: 'test_generation',
    codeChangeType: 'Payment Processing',
    riskLevel: 'high',
    potentialImpact: 'Failed transactions during peak shopping',
    affectedFeatures: ['checkout', 'payment', 'cart'],
    description: 'AI generates comprehensive tests for promotional code stacking, inventory validation, and payment edge cases'
  },
  {
    name: 'inventory_race_conditions',
    type: 'code_review',
    codeChangeType: 'Inventory Management',
    riskLevel: 'critical',
    potentialImpact: 'Overselling items during high traffic',
    affectedFeatures: ['inventory', 'product_availability', 'order_processing'],
    description: 'AI review identifies potential race conditions in inventory updates that could cause overselling'
  },
  {
    name: 'shipping_calculator_errors',
    type: 'risk_analysis',
    codeChangeType: 'Shipping Logic',
    riskLevel: 'medium',
    potentialImpact: 'Incorrect shipping costs for international orders',
    affectedFeatures: ['shipping', 'checkout', 'international_orders'],
    description: 'AI analyzes shipping calculator changes for international address edge cases and bulk order scenarios'
  },
  {
    name: 'promotion_stacking_bugs',
    type: 'test_generation',
    codeChangeType: 'Promotional Logic',
    riskLevel: 'high',
    potentialImpact: 'Incorrect discount calculations costing revenue',
    affectedFeatures: ['promotions', 'pricing', 'checkout'],
    description: 'AI generates tests for complex promotional code combinations and discount stacking scenarios'
  },
  {
    name: 'payment_timeout_handling',
    type: 'code_review',
    codeChangeType: 'Payment Integration',
    riskLevel: 'high',
    potentialImpact: 'Payment gateway timeouts causing failed checkouts',
    affectedFeatures: ['payment', 'checkout', 'external_apis'],
    description: 'AI review checks timeout handling and retry logic for payment gateway integrations'
  },
  {
    name: 'database_query_optimization',
    type: 'risk_analysis',
    codeChangeType: 'Database Queries',
    riskLevel: 'medium',
    potentialImpact: 'Slow product searches during traffic spikes',
    affectedFeatures: ['product_search', 'database', 'performance'],
    description: 'AI analyzes query performance impact and suggests optimizations for high-traffic scenarios'
  }
]

// Simulate AI analysis results
function simulateAIAnalysis(scenario: PreventionScenario): PreventionResult['preventionDetails'] {
  const baseDetails = {
    analysisType: scenario.type === 'code_review' ? 'AI Code Review' : 
                 scenario.type === 'test_generation' ? 'AI Test Generation' : 'Risk Analysis',
    riskLevel: scenario.riskLevel,
    issuesFound: 0,
    testsGenerated: 0,
    codeReviewScore: 85,
    recommendations: [],
    wouldBlockDeployment: false,
    confidenceScore: 92
  }

  switch (scenario.name) {
    case 'checkout_edge_cases':
      return {
        ...baseDetails,
        testsGenerated: 15,
        issuesFound: 0,
        recommendations: [
          'Generated tests for promotional code stacking scenarios',
          'Added edge cases for international payment methods',
          'Created tests for inventory availability during checkout',
          'Added timeout handling tests for payment processing'
        ],
        wouldBlockDeployment: false,
        confidenceScore: 94
      }

    case 'inventory_race_conditions':
      return {
        ...baseDetails,
        issuesFound: 3,
        testsGenerated: 8,
        codeReviewScore: 65,
        recommendations: [
          'CRITICAL: Potential race condition in inventory.updateQuantity()',
          'Add database transaction isolation for inventory updates',
          'Implement optimistic locking for concurrent inventory operations',
          'Consider using Redis for inventory reservation during checkout'
        ],
        wouldBlockDeployment: true,
        confidenceScore: 89
      }

    case 'shipping_calculator_errors':
      return {
        ...baseDetails,
        issuesFound: 2,
        testsGenerated: 12,
        codeReviewScore: 78,
        recommendations: [
          'Missing validation for postal codes in remote regions',
          'Bulk order weight calculation may overflow for large quantities',
          'Add fallback handling for shipping API timeouts',
          'Consider caching shipping rates for common destinations'
        ],
        wouldBlockDeployment: false,
        confidenceScore: 87
      }

    case 'promotion_stacking_bugs':
      return {
        ...baseDetails,
        testsGenerated: 22,
        issuesFound: 1,
        recommendations: [
          'Generated comprehensive tests for discount combinations',
          'Added edge cases for percentage + fixed amount promotions',
          'Minor issue: Missing validation for negative total amounts',
          'Created tests for expired promotion code handling'
        ],
        wouldBlockDeployment: false,
        confidenceScore: 91
      }

    case 'payment_timeout_handling':
      return {
        ...baseDetails,
        issuesFound: 4,
        testsGenerated: 6,
        codeReviewScore: 72,
        recommendations: [
          'CRITICAL: No retry logic for payment gateway timeouts',
          'Missing timeout configuration for different payment methods',
          'Add circuit breaker pattern for payment service calls',
          'Implement graceful degradation when payment service is slow'
        ],
        wouldBlockDeployment: true,
        confidenceScore: 88
      }

    case 'database_query_optimization':
      return {
        ...baseDetails,
        issuesFound: 2,
        testsGenerated: 5,
        codeReviewScore: 82,
        recommendations: [
          'Product search query missing index on category + price fields',
          'Consider pagination for large result sets',
          'Add query performance monitoring for slow queries',
          'Cache frequently accessed product data'
        ],
        wouldBlockDeployment: false,
        confidenceScore: 86
      }

    default:
      return baseDetails
  }
}

export async function GET() {
  try {
    return NextResponse.json({
      availableScenarios
    })
  } catch (error) {
    Sentry.captureException(error)
    return NextResponse.json(
      { error: 'Failed to load prevention scenarios' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const span = Sentry.startSpan(
    { name: 'error-prevention-test', op: 'demo.error_prevention' },
    async () => {
      try {
        const body = await request.json()
        const { scenario } = body

        if (!scenario) {
          return NextResponse.json(
            { error: 'Scenario name is required' },
            { status: 400 }
          )
        }

        const selectedScenario = availableScenarios.find(s => s.name === scenario)
        if (!selectedScenario) {
          return NextResponse.json(
            { error: 'Invalid scenario' },
            { status: 400 }
          )
        }

        // Add context for the scenario
        Sentry.setContext('error_prevention_scenario', {
          scenario_name: selectedScenario.name,
          code_change_type: selectedScenario.codeChangeType,
          risk_level: selectedScenario.riskLevel,
          affected_features: selectedScenario.affectedFeatures,
          analysis_type: selectedScenario.type
        })

        // Add breadcrumb for scenario execution
        Sentry.addBreadcrumb({
          message: `Error prevention analysis: ${selectedScenario.name}`,
          category: 'error_prevention',
          level: 'info',
          data: {
            scenario: selectedScenario.name,
            type: selectedScenario.type,
            risk_level: selectedScenario.riskLevel
          }
        })

        // Simulate AI analysis
        const preventionDetails = simulateAIAnalysis(selectedScenario)

        // Capture event with analysis results
        const eventId = Sentry.captureMessage(
          `Error Prevention Analysis: ${selectedScenario.name}`,
          {
            level: preventionDetails.wouldBlockDeployment ? 'warning' : 'info',
            tags: {
              scenario: selectedScenario.name,
              analysis_type: selectedScenario.type,
              risk_level: selectedScenario.riskLevel,
              would_block: preventionDetails.wouldBlockDeployment
            },
            extra: {
              prevention_details: preventionDetails,
              scenario_details: selectedScenario
            }
          }
        )

        const result: PreventionResult = {
          success: true,
          scenario: selectedScenario.name,
          eventId,
          preventionDetails
        }

        return NextResponse.json(result)

      } catch (error) {
        console.error('Error prevention test failed:', error)
        Sentry.captureException(error)
        
        return NextResponse.json(
          { error: 'Internal server error' },
          { status: 500 }
        )
      }
    }
  )

  return span
}