'use client'

import { useState, useEffect } from 'react'
import * as Sentry from '@sentry/nextjs'

interface WebVitalsData {
  name: string
  value: number
  rating: 'good' | 'needs-improvement' | 'poor'
  delta: number
  id: string
}

interface PageSpeedMetrics {
  lcp?: WebVitalsData
  fid?: WebVitalsData
  cls?: WebVitalsData
  ttfb?: WebVitalsData
}

export default function PageSpeedMonitor() {
  const [metrics, setMetrics] = useState<PageSpeedMetrics>({})
  const [isLoading, setIsLoading] = useState(false)
  const [testResults, setTestResults] = useState<any>(null)

  // Monitor Web Vitals in real-time
  useEffect(() => {
    // Dynamically import web-vitals to avoid SSR issues
    const measureWebVitals = async () => {
      if (typeof window !== 'undefined') {
        try {
          const { onCLS, onFID, onLCP, onTTFB } = await import('web-vitals')
          
          const handleVital = (vital: WebVitalsData) => {
            // Send to Sentry
            Sentry.setMeasurement(vital.name, vital.value)
            
            // Add breadcrumb for performance tracking
            Sentry.addBreadcrumb({
              message: `Web Vital: ${vital.name}`,
              level: vital.rating === 'poor' ? 'warning' : 'info',
              data: {
                metric: vital.name,
                value: vital.value,
                rating: vital.rating,
                delta: vital.delta
              }
            })
            
            // Update local state
            setMetrics(prev => ({
              ...prev,
              [vital.name.toLowerCase()]: vital
            }))
            
            // Alert on poor performance
            if (vital.rating === 'poor') {
              Sentry.captureMessage(`Poor Web Vital: ${vital.name}`, {
                level: 'warning',
                tags: {
                  web_vital: vital.name,
                  performance_issue: true
                },
                extra: {
                  value: vital.value,
                  rating: vital.rating,
                  page: window.location.pathname
                }
              })
            }
          }
          
          // Measure Core Web Vitals
          onCLS(handleVital)
          onFID(handleVital)
          onLCP(handleVital)
          onTTFB(handleVital)
          
        } catch (error) {
          console.warn('Web Vitals measurement failed:', error)
          Sentry.captureException(error)
        }
      }
    }
    
    measureWebVitals()
  }, [])

  const runPageSpeedTest = async (scenario: string = 'normal') => {
    setIsLoading(true)
    
    try {
      const response = await fetch(`/api/page-speed-test?scenario=${scenario}&type=full&images=12`)
      const results = await response.json()
      
      setTestResults(results)
      
      // Track the test results in Sentry
      Sentry.addBreadcrumb({
        message: 'Page speed test completed',
        level: 'info',
        data: {
          scenario,
          performanceScore: results.performanceScore?.score,
          grade: results.performanceScore?.grade
        }
      })
      
    } catch (error) {
      console.error('Page speed test failed:', error)
      Sentry.captureException(error)
    } finally {
      setIsLoading(false)
    }
  }

  const getMetricColor = (rating?: string) => {
    switch (rating) {
      case 'good': return 'text-green-600'
      case 'needs-improvement': return 'text-yellow-600'
      case 'poor': return 'text-red-600'
      default: return 'text-gray-500'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 75) return 'text-yellow-600'
    if (score >= 60) return 'text-orange-600'
    return 'text-red-600'
  }

  const formatMetricValue = (name: string, value: number) => {
    switch (name) {
      case 'lcp':
      case 'fid':
      case 'ttfb':
        return `${value.toFixed(0)}ms`
      case 'cls':
        return value.toFixed(3)
      default:
        return value.toString()
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Page Speed Monitoring</h3>
        <div className="text-xs text-gray-500">Live Web Vitals</div>
      </div>

      {/* Real-time Web Vitals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['lcp', 'fid', 'cls', 'ttfb'].map(metricName => {
          const metric = metrics[metricName as keyof PageSpeedMetrics]
          return (
            <div key={metricName} className="text-center p-3 border rounded-lg">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                {metricName.toUpperCase()}
              </div>
              <div className={`text-lg font-semibold mt-1 ${getMetricColor(metric?.rating)}`}>
                {metric ? formatMetricValue(metricName, metric.value) : '--'}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {metric ? metric.rating : 'measuring...'}
              </div>
            </div>
          )
        })}
      </div>

      {/* Performance Test Controls */}
      <div className="border-t pt-6">
        <h4 className="font-medium text-gray-900 mb-4">Performance Test Scenarios</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { id: 'normal', label: 'Normal Load' },
            { id: 'database_bottleneck', label: 'DB Bottleneck' },
            { id: 'cold_start', label: 'Cold Start' },
            { id: 'third_party_timeout', label: '3rd Party Timeout' },
            { id: 'memory_pressure', label: 'Memory Pressure' },
            { id: 'cdn_miss', label: 'CDN Miss' }
          ].map(scenario => (
            <button
              key={scenario.id}
              onClick={() => runPageSpeedTest(scenario.id)}
              disabled={isLoading}
              className="px-3 py-2 text-sm border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {scenario.label}
            </button>
          ))}
        </div>
      </div>

      {/* Test Results */}
      {testResults && (
        <div className="border-t pt-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-900">Latest Test Results</h4>
            <div className="text-right">
              <div className={`text-2xl font-bold ${getScoreColor(testResults.performanceScore?.score || 0)}`}>
                {testResults.performanceScore?.score || 0}
              </div>
              <div className="text-sm text-gray-500">
                Grade: {testResults.performanceScore?.grade || 'N/A'}
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {testResults.metrics.ttfb && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="font-medium text-gray-700">TTFB</div>
                <div className={`text-lg font-semibold ${testResults.metrics.ttfb.status === 'good' ? 'text-green-600' : 'text-red-600'}`}>
                  {testResults.metrics.ttfb.duration}ms
                </div>
                <div className="text-xs text-gray-500 capitalize">
                  {testResults.metrics.ttfb.status.replace('_', ' ')}
                </div>
              </div>
            )}
            
            {testResults.metrics.lcp && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="font-medium text-gray-700">LCP</div>
                <div className={`text-lg font-semibold ${testResults.metrics.lcp.status === 'good' ? 'text-green-600' : 'text-red-600'}`}>
                  {testResults.metrics.lcp.duration}ms
                </div>
                <div className="text-xs text-gray-500 capitalize">
                  {testResults.metrics.lcp.status.replace('_', ' ')}
                </div>
              </div>
            )}
            
            {testResults.metrics.bundle && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="font-medium text-gray-700">Bundle Processing</div>
                <div className={`text-lg font-semibold ${testResults.metrics.bundle.duration < 100 ? 'text-green-600' : 'text-red-600'}`}>
                  {testResults.metrics.bundle.duration}ms
                </div>
                <div className="text-xs text-gray-500">
                  {testResults.metrics.bundle.details?.bundleSize}
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-4 text-xs text-gray-500">
            Scenario: {testResults.scenario} • Tested at {new Date(testResults.timestamp).toLocaleTimeString()}
          </div>
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
          <span className="ml-2 text-sm text-gray-600">Running performance test...</span>
        </div>
      )}
    </div>
  )
}