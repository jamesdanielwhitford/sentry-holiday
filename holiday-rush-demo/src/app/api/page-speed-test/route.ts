import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'

// Simulate slow TTFB scenarios for demonstration
async function simulateSlowTTFB(scenario: string): Promise<void> {
  return Sentry.startSpan(
    {
      name: `ttfb.simulation.${scenario}`,
      attributes: {
        'ttfb.scenario': scenario,
        'ttfb.type': 'simulation'
      }
    },
    async () => {
      let delay = 100
      
      switch (scenario) {
        case 'database_bottleneck':
          delay = Math.random() > 0.7 ? 2000 : 300 // Simulate occasional slow queries
          break
        case 'cold_start':
          delay = Math.random() > 0.8 ? 3000 : 150 // Simulate serverless cold starts
          break
        case 'third_party_timeout':
          delay = Math.random() > 0.9 ? 5000 : 200 // Simulate third-party service timeouts
          break
        case 'memory_pressure':
          delay = Math.random() > 0.6 ? 1500 : 250 // Simulate memory pressure slowing responses
          break
        case 'cdn_miss':
          delay = Math.random() > 0.5 ? 800 : 100 // Simulate CDN cache misses
          break
        default:
          delay = 100
      }
      
      await new Promise(resolve => setTimeout(resolve, delay))
      
      // Track TTFB performance
      Sentry.setMeasurement('ttfb.delay', delay)
      
      if (delay > 1000) {
        Sentry.addBreadcrumb({
          message: 'Slow TTFB detected',
          level: 'warning',
          data: {
            scenario,
            delay,
            threshold_exceeded: true
          }
        })
      }
    }
  )
}

// Simulate heavy image processing that affects LCP
async function simulateImageProcessing(imageCount: number): Promise<any> {
  return Sentry.startSpan(
    {
      name: 'image.processing',
      attributes: {
        'image.count': imageCount,
        'image.processing_type': 'optimization'
      }
    },
    async () => {
      // Simulate image optimization that gets slower with more images
      const processingTime = imageCount * 50 + Math.random() * 200
      await new Promise(resolve => setTimeout(resolve, processingTime))
      
      Sentry.setMeasurement('image.processing_time', processingTime)
      
      return {
        processed: imageCount,
        optimizationSavings: `${Math.round(imageCount * 0.3)}KB saved`,
        processingTime: `${processingTime}ms`
      }
    }
  )
}

// Simulate CSS/JS bundling that affects CLS and FID
async function simulateBundleProcessing(): Promise<any> {
  return Sentry.startSpan(
    {
      name: 'bundle.processing',
      attributes: {
        'bundle.type': 'css_js_optimization'
      }
    },
    async () => {
      const bundleSize = Math.random() * 500 + 100 // 100-600KB
      const processingTime = bundleSize * 2 // 2ms per KB
      
      await new Promise(resolve => setTimeout(resolve, processingTime))
      
      Sentry.setMeasurement('bundle.size_kb', bundleSize)
      Sentry.setMeasurement('bundle.processing_time', processingTime)
      
      return {
        bundleSize: `${Math.round(bundleSize)}KB`,
        processingTime: `${Math.round(processingTime)}ms`,
        compressionRatio: '68%'
      }
    }
  )
}

export async function GET(request: NextRequest) {
  return Sentry.startSpan(
    {
      name: 'GET /api/page-speed-test',
      attributes: {
        'http.method': 'GET',
        'http.route': '/api/page-speed-test'
      }
    },
    async () => {
      try {
        const { searchParams } = new URL(request.url)
        const scenario = searchParams.get('scenario') || 'normal'
        const imageCount = parseInt(searchParams.get('images') || '8')
        const testType = searchParams.get('type') || 'full'
        
        // Add request context to Sentry
        Sentry.setContext('page_speed_test', {
          scenario,
          imageCount,
          testType,
          userAgent: request.headers.get('user-agent'),
          timestamp: new Date().toISOString()
        })
        
        const results: any = {
          scenario,
          testType,
          timestamp: new Date().toISOString(),
          metrics: {}
        }
        
        // Test TTFB scenarios
        if (testType === 'full' || testType === 'ttfb') {
          const ttfbStart = Date.now()
          await simulateSlowTTFB(scenario)
          const ttfbEnd = Date.now()
          
          results.metrics.ttfb = {
            duration: ttfbEnd - ttfbStart,
            status: ttfbEnd - ttfbStart < 600 ? 'good' : ttfbEnd - ttfbStart < 1600 ? 'needs_improvement' : 'poor',
            scenario: scenario
          }
        }
        
        // Test image processing (affects LCP)
        if (testType === 'full' || testType === 'lcp') {
          const lcpStart = Date.now()
          const imageResults = await simulateImageProcessing(imageCount)
          const lcpEnd = Date.now()
          
          results.metrics.lcp = {
            duration: lcpEnd - lcpStart,
            status: lcpEnd - lcpStart < 2500 ? 'good' : lcpEnd - lcpStart < 4000 ? 'needs_improvement' : 'poor',
            imageProcessing: imageResults
          }
        }
        
        // Test bundle processing (affects CLS and FID)
        if (testType === 'full' || testType === 'cls_fid') {
          const bundleStart = Date.now()
          const bundleResults = await simulateBundleProcessing()
          const bundleEnd = Date.now()
          
          results.metrics.bundle = {
            duration: bundleEnd - bundleStart,
            details: bundleResults,
            cls_impact: Math.random() > 0.7 ? 'layout_shift_detected' : 'stable',
            fid_impact: bundleEnd - bundleStart > 100 ? 'delayed_interactivity' : 'responsive'
          }
        }
        
        // Generate overall performance score
        const overallScore = calculatePerformanceScore(results.metrics)
        results.performanceScore = {
          score: overallScore,
          grade: overallScore >= 90 ? 'A' : overallScore >= 75 ? 'B' : overallScore >= 60 ? 'C' : 'D'
        }
        
        // Track critical performance thresholds
        if (results.metrics.ttfb?.duration > 1000) {
          Sentry.captureMessage('Critical TTFB threshold exceeded', {
            level: 'warning',
            tags: {
              test_type: 'page_speed',
              metric: 'ttfb'
            },
            extra: {
              duration: results.metrics.ttfb.duration,
              scenario: scenario
            }
          })
        }
        
        return NextResponse.json(results)
        
      } catch (error) {
        Sentry.captureException(error)
        console.error('Page speed test error:', error)
        return NextResponse.json(
          { error: 'Page speed test failed' },
          { status: 500 }
        )
      }
    }
  )
}

function calculatePerformanceScore(metrics: any): number {
  let score = 100
  
  // Deduct points for poor TTFB
  if (metrics.ttfb?.duration > 1600) {
    score -= 30
  } else if (metrics.ttfb?.duration > 600) {
    score -= 15
  }
  
  // Deduct points for poor LCP
  if (metrics.lcp?.duration > 4000) {
    score -= 25
  } else if (metrics.lcp?.duration > 2500) {
    score -= 10
  }
  
  // Deduct points for bundle issues
  if (metrics.bundle?.cls_impact === 'layout_shift_detected') {
    score -= 10
  }
  
  if (metrics.bundle?.fid_impact === 'delayed_interactivity') {
    score -= 15
  }
  
  return Math.max(0, score)
}