'use client'

import React, { useState } from 'react'
import * as Sentry from '@sentry/nextjs'

interface AlertScenario {
  name: string
  type: string
  userImpact: string
  affectedUsers: number
  errorFrequency: number
  estimatedRevenueImpact: number
  description: string
}

interface AlertResult {
  success: boolean
  scenario: string
  eventId: string
  alertDetails: {
    wouldTriggerAlert: boolean
    userImpact: string
    affectedUsers: number
    estimatedRevenueImpact: number
    responsibleTeam: string
    alertDestination: string
    groupedWith: string
    dynamicThreshold: {
      applied: boolean
      reason: string
    }
  }
}

export default function SmartAlertingDemo() {
  const [scenarios, setScenarios] = useState<AlertScenario[]>([])
  const [loading, setLoading] = useState(false)
  const [lastResult, setLastResult] = useState<AlertResult | null>(null)
  const [selectedScenario, setSelectedScenario] = useState('')

  React.useEffect(() => {
    // Load available scenarios
    fetch('/api/smart-alerting-test')
      .then(res => res.json())
      .then(data => setScenarios(data.availableScenarios))
      .catch(error => console.error('Failed to load scenarios:', error))
  }, [])

  const triggerScenario = async (scenarioName: string) => {
    setLoading(true)
    setSelectedScenario(scenarioName)
    
    try {
      // Add breadcrumb for testing
      Sentry.addBreadcrumb({
        message: `User triggered alert test: ${scenarioName}`,
        category: 'smart_alerting_demo',
        level: 'info',
        data: { scenario: scenarioName }
      })

      const response = await fetch('/api/smart-alerting-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ scenario: scenarioName })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      setLastResult(result)
      
    } catch (error) {
      console.error('Failed to trigger scenario:', error)
      Sentry.captureException(error)
    } finally {
      setLoading(false)
      setSelectedScenario('')
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'text-red-600 bg-red-50'
      case 'high': return 'text-orange-600 bg-orange-50'
      case 'medium': return 'text-yellow-600 bg-yellow-50'
      case 'low': return 'text-green-600 bg-green-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getButtonColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'bg-red-600 hover:bg-red-700'
      case 'high': return 'bg-orange-600 hover:bg-orange-700'
      case 'medium': return 'bg-yellow-600 hover:bg-yellow-700'
      case 'low': return 'bg-green-600 hover:bg-green-700'
      default: return 'bg-gray-600 hover:bg-gray-700'
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Smart Alerting Demo
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Test different error scenarios to see how smart alerting would handle them during holiday traffic. 
          Each scenario demonstrates different user impact levels, error grouping, and alert routing strategies.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scenarios.map((scenario) => (
          <div key={scenario.name} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-gray-900 capitalize">
                {scenario.name.replace(/_/g, ' ')}
              </h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getImpactColor(scenario.userImpact)}`}>
                {scenario.userImpact} impact
              </span>
            </div>
            
            <p className="text-gray-600 mb-4 text-sm">
              {scenario.description}
            </p>
            
            <div className="space-y-2 mb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Affected Users:</span>
                <span className="font-medium">{scenario.affectedUsers?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Error Frequency:</span>
                <span className="font-medium">{scenario.errorFrequency}/hour</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Revenue Impact:</span>
                <span className="font-medium">${scenario.estimatedRevenueImpact?.toLocaleString()}</span>
              </div>
            </div>
            
            <button
              onClick={() => triggerScenario(scenario.name)}
              disabled={loading}
              className={`w-full py-2 px-4 rounded-md text-white font-medium transition-colors ${
                loading && selectedScenario === scenario.name 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : getButtonColor(scenario.userImpact)
              }`}
            >
              {loading && selectedScenario === scenario.name ? 'Triggering...' : 'Trigger Scenario'}
            </button>
          </div>
        ))}
      </div>

      {lastResult && (
        <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Alert Processing Result</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Scenario Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Scenario:</span>
                  <span className="font-medium capitalize">{lastResult.scenario.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Sentry Event ID:</span>
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded">{lastResult.eventId}</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Affected Users:</span>
                  <span className="font-medium">{lastResult.alertDetails.affectedUsers.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Revenue Impact:</span>
                  <span className="font-medium">${lastResult.alertDetails.estimatedRevenueImpact.toLocaleString()}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Smart Alerting Response</h3>
              <div className="space-y-3">
                <div className={`p-3 rounded-md ${
                  lastResult.alertDetails.wouldTriggerAlert 
                    ? 'bg-red-50 border border-red-200' 
                    : 'bg-gray-50 border border-gray-200'
                }`}>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      lastResult.alertDetails.wouldTriggerAlert ? 'bg-red-500' : 'bg-gray-400'
                    }`}></div>
                    <span className="font-medium">
                      {lastResult.alertDetails.wouldTriggerAlert ? 'Alert Triggered' : 'Alert Suppressed'}
                    </span>
                  </div>
                </div>
                
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Responsible Team:</span>
                    <span className="font-medium capitalize">{lastResult.alertDetails.responsibleTeam}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Alert Destination:</span>
                    <span className="font-medium">{lastResult.alertDetails.alertDestination}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">User Impact Level:</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getImpactColor(lastResult.alertDetails.userImpact)}`}>
                      {lastResult.alertDetails.userImpact}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-sm">Grouped With:</span>
                    <p className="text-sm mt-1">{lastResult.alertDetails.groupedWith}</p>
                  </div>
                  {lastResult.alertDetails.dynamicThreshold.applied && (
                    <div className="bg-blue-50 p-2 rounded">
                      <span className="text-blue-800 text-sm font-medium">Dynamic Threshold Applied</span>
                      <p className="text-blue-600 text-xs mt-1">{lastResult.alertDetails.dynamicThreshold.reason}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">How Smart Alerting Works</h3>
        <div className="text-blue-800 text-sm space-y-2">
          <p><strong>Dynamic Thresholds:</strong> Error rate thresholds automatically adjust during holiday traffic spikes to reduce false alarms.</p>
          <p><strong>Intelligent Grouping:</strong> Similar errors are clustered together to prevent alert spam from the same root cause.</p>
          <p><strong>Impact-Based Routing:</strong> High-impact errors trigger immediate PagerDuty alerts, while low-impact issues go to Slack.</p>
          <p><strong>Team Ownership:</strong> Alerts are routed to the appropriate team based on the error type and code ownership rules.</p>
        </div>
      </div>
    </div>
  )
}