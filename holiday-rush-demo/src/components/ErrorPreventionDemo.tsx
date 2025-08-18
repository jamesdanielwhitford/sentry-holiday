'use client'

import React, { useState } from 'react'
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

export default function ErrorPreventionDemo() {
  const [scenarios, setScenarios] = useState<PreventionScenario[]>([])
  const [loading, setLoading] = useState(false)
  const [lastResult, setLastResult] = useState<PreventionResult | null>(null)
  const [selectedScenario, setSelectedScenario] = useState('')

  React.useEffect(() => {
    // Load available scenarios
    fetch('/api/error-prevention-test')
      .then(res => res.json())
      .then(data => setScenarios(data.availableScenarios))
      .catch(error => console.error('Failed to load scenarios:', error))
  }, [])

  const triggerAnalysis = async (scenarioName: string) => {
    setLoading(true)
    setSelectedScenario(scenarioName)
    
    try {
      // Add breadcrumb for testing
      Sentry.addBreadcrumb({
        message: `User triggered error prevention analysis: ${scenarioName}`,
        category: 'error_prevention_demo',
        level: 'info',
        data: { scenario: scenarioName }
      })

      const response = await fetch('/api/error-prevention-test', {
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
      console.error('Failed to trigger analysis:', error)
      Sentry.captureException(error)
    } finally {
      setLoading(false)
      setSelectedScenario('')
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200'
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200'
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'low': return 'text-green-600 bg-green-50 border-green-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getButtonColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'bg-red-600 hover:bg-red-700'
      case 'high': return 'bg-orange-600 hover:bg-orange-700'
      case 'medium': return 'bg-yellow-600 hover:bg-yellow-700'
      case 'low': return 'bg-green-600 hover:bg-green-700'
      default: return 'bg-gray-600 hover:bg-gray-700'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'code_review': return '🔍'
      case 'test_generation': return '🧪'
      case 'risk_analysis': return '⚠️'
      default: return '🤖'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-yellow-600'
    if (score >= 70) return 'text-orange-600'
    return 'text-red-600'
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Error Prevention Demo
        </h1>
        <p className="text-lg text-gray-600 max-w-4xl mx-auto">
          Test Sentry's AI-powered error prevention tools. See how AI code reviews, automated test generation, 
          and risk analysis catch potential issues before they reach production during peak holiday traffic.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scenarios.map((scenario) => (
          <div key={scenario.name} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{getTypeIcon(scenario.type)}</span>
                <h3 className="text-xl font-semibold text-gray-900">
                  {scenario.codeChangeType}
                </h3>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(scenario.riskLevel)}`}>
                {scenario.riskLevel} risk
              </span>
            </div>
            
            <p className="text-gray-600 mb-4 text-sm">
              {scenario.description}
            </p>
            
            <div className="space-y-2 mb-4">
              <div>
                <span className="text-sm text-gray-500">Analysis Type:</span>
                <span className="ml-2 text-sm font-medium capitalize">
                  {scenario.type.replace('_', ' ')}
                </span>
              </div>
              <div>
                <span className="text-sm text-gray-500">Potential Impact:</span>
                <p className="text-sm mt-1 text-gray-700">{scenario.potentialImpact}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Affected Features:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {scenario.affectedFeatures.map(feature => (
                    <span key={feature} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {feature.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <button
              onClick={() => triggerAnalysis(scenario.name)}
              disabled={loading}
              className={`w-full py-2 px-4 rounded-md text-white font-medium transition-colors ${
                loading && selectedScenario === scenario.name 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : getButtonColor(scenario.riskLevel)
              }`}
            >
              {loading && selectedScenario === scenario.name ? 'Analyzing...' : 'Run AI Analysis'}
            </button>
          </div>
        ))}
      </div>

      {lastResult && (
        <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">AI Analysis Results</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Analysis Overview</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Analysis Type:</span>
                  <span className="font-medium">{lastResult.preventionDetails.analysisType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Sentry Event ID:</span>
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded">{lastResult.eventId}</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Issues Found:</span>
                  <span className={`font-medium ${lastResult.preventionDetails.issuesFound > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {lastResult.preventionDetails.issuesFound}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tests Generated:</span>
                  <span className="font-medium text-blue-600">{lastResult.preventionDetails.testsGenerated}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Code Review Score:</span>
                  <span className={`font-medium ${getScoreColor(lastResult.preventionDetails.codeReviewScore)}`}>
                    {lastResult.preventionDetails.codeReviewScore}/100
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Confidence Score:</span>
                  <span className={`font-medium ${getScoreColor(lastResult.preventionDetails.confidenceScore)}`}>
                    {lastResult.preventionDetails.confidenceScore}%
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Deployment Decision</h3>
              <div className={`p-4 rounded-md border ${
                lastResult.preventionDetails.wouldBlockDeployment 
                  ? 'bg-red-50 border-red-200' 
                  : 'bg-green-50 border-green-200'
              }`}>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    lastResult.preventionDetails.wouldBlockDeployment ? 'bg-red-500' : 'bg-green-500'
                  }`}></div>
                  <span className="font-medium">
                    {lastResult.preventionDetails.wouldBlockDeployment ? 'Deployment Blocked' : 'Deployment Approved'}
                  </span>
                </div>
                <p className="text-sm mt-2 text-gray-600">
                  {lastResult.preventionDetails.wouldBlockDeployment 
                    ? 'Critical issues found that must be addressed before production deployment'
                    : 'Code changes meet quality standards and can be deployed safely'
                  }
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">AI Recommendations</h3>
            <div className="space-y-2">
              {lastResult.preventionDetails.recommendations.map((rec, index) => (
                <div key={index} className={`p-3 rounded-md border ${
                  rec.includes('CRITICAL') 
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : rec.includes('Generated') || rec.includes('Added')
                    ? 'bg-green-50 border-green-200 text-green-800'
                    : 'bg-yellow-50 border-yellow-200 text-yellow-800'
                }`}>
                  <div className="flex items-start space-x-2">
                    <span className="text-lg">
                      {rec.includes('CRITICAL') ? '🚨' : 
                       rec.includes('Generated') || rec.includes('Added') ? '✅' : '⚠️'}
                    </span>
                    <span className="text-sm">{rec}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">How AI Error Prevention Works</h3>
        <div className="text-blue-800 text-sm space-y-2">
          <p><strong>🔍 AI Code Reviews:</strong> Analyze code changes for potential race conditions, timeout handling, and integration issues.</p>
          <p><strong>🧪 Test Generation:</strong> Automatically create comprehensive test cases for edge cases like promotional stacking and international orders.</p>
          <p><strong>⚠️ Risk Analysis:</strong> Assess the impact of code changes on critical holiday shopping flows and suggest optimizations.</p>
          <p><strong>🚫 Deployment Blocking:</strong> Prevent high-risk changes from reaching production during peak shopping periods.</p>
        </div>
      </div>
    </div>
  )
}