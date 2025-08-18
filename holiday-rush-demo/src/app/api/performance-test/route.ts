import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'

// Simulate high-load scenarios for performance monitoring testing
export async function GET(request: NextRequest) {
  return Sentry.startSpan(
    { 
      name: 'GET /api/performance-test',
      attributes: {
        'http.method': 'GET',
        'http.route': '/api/performance-test'
      }
    },
    async () => {
      try {
        const { searchParams } = new URL(request.url)
        const scenario = searchParams.get('scenario') || 'default'
        const intensity = parseInt(searchParams.get('intensity') || '1')

        Sentry.setContext('performance_test', {
          scenario,
          intensity,
          timestamp: new Date().toISOString()
        })

        switch (scenario) {
          case 'slow_database':
            await simulateSlowDatabase(intensity)
            break
          case 'memory_leak':
            simulateMemoryIntensiveOperation(intensity)
            break
          case 'third_party_timeout':
            await simulateThirdPartyTimeouts(intensity)
            break
          case 'cpu_intensive':
            simulateCPUIntensiveOperation(intensity)
            break
          case 'holiday_rush':
            await simulateHolidayRushScenario(intensity)
            break
          default:
            await simulateDefaultLoad()
        }

        return NextResponse.json({
          success: true,
          scenario,
          intensity,
          message: `Performance test completed: ${scenario} with intensity ${intensity}`
        })

      } catch (error) {
        Sentry.captureException(error)
        return NextResponse.json(
          { error: 'Performance test failed', details: error.message },
          { status: 500 }
        )
      }
    }
  )
}

// Simulate slow database queries under load
async function simulateSlowDatabase(intensity: number): Promise<void> {
  return Sentry.startSpan(
    {
      name: 'db.slow_query_simulation',
      attributes: {
        'db.operation': 'SELECT',
        'db.name': 'holiday_products',
        'test.intensity': intensity
      }
    },
    async () => {
      // Simulate database queries getting exponentially slower under load
      const baseDelay = 100
      const loadFactor = Math.pow(intensity, 2)
      const delay = baseDelay * loadFactor
      
      console.log(`Simulating slow database query: ${delay}ms delay`)
      await new Promise(resolve => setTimeout(resolve, delay))
      
      // Simulate occasional database timeouts during extreme load
      if (intensity > 5 && Math.random() > 0.7) {
        throw new Error('Database connection timeout')
      }
    }
  )
}

// Simulate memory-intensive operations that worsen under load
function simulateMemoryIntensiveOperation(intensity: number): void {
  Sentry.startSpan(
    {
      name: 'memory.intensive_operation',
      attributes: {
        'test.intensity': intensity,
        'memory.operation': 'large_array_processing'
      }
    },
    () => {
      // Create increasingly large arrays based on intensity
      const arraySize = intensity * 100000
      console.log(`Simulating memory intensive operation: ${arraySize} elements`)
      
      const largeArray = new Array(arraySize).fill(0).map((_, i) => ({
        id: i,
        data: Math.random().toString(36),
        metadata: {
          timestamp: Date.now(),
          processed: false,
          score: Math.random() * 100
        }
      }))

      // Perform CPU-intensive operations on the array
      const processed = largeArray
        .filter(item => item.score > 50)
        .map(item => ({ ...item, processed: true }))
        .sort((a, b) => b.score - a.score)
        .slice(0, Math.min(1000, arraySize / 10))

      // Track memory usage
      if (typeof window === 'undefined' && process.memoryUsage) {
        const memUsage = process.memoryUsage()
        Sentry.setMeasurement('memory.heap_used', memUsage.heapUsed)
        Sentry.setMeasurement('memory.heap_total', memUsage.heapTotal)
        Sentry.setMeasurement('memory.external', memUsage.external)
      }

      console.log(`Processed ${processed.length} items from ${arraySize} total`)
      
      // Cleanup to prevent actual memory leak
      largeArray.length = 0
      processed.length = 0
    }
  )
}

// Simulate third-party service timeouts
async function simulateThirdPartyTimeouts(intensity: number): Promise<void> {
  const services = ['payment-gateway', 'inventory-service', 'shipping-calculator', 'fraud-detection']
  
  const promises = services.map(service => 
    Sentry.startSpan(
      {
        name: `http.client.${service}`,
        attributes: {
          'http.method': 'POST',
          'http.url': `https://api.${service}.com/process`,
          'test.intensity': intensity
        }
      },
      async () => {
        // Higher intensity = higher chance of timeout
        const timeoutChance = Math.min(intensity * 0.1, 0.8)
        const shouldTimeout = Math.random() < timeoutChance
        
        if (shouldTimeout) {
          const timeoutDelay = 5000 + (intensity * 1000)
          await new Promise(resolve => setTimeout(resolve, timeoutDelay))
          throw new Error(`${service} service timeout after ${timeoutDelay}ms`)
        } else {
          // Normal response time with some variation
          const normalDelay = 200 + (Math.random() * 300)
          await new Promise(resolve => setTimeout(resolve, normalDelay))
          return { service, status: 'success', responseTime: normalDelay }
        }
      }
    )
  )

  try {
    await Promise.allSettled(promises)
  } catch (error) {
    console.warn('Some third-party services timed out:', error)
  }
}

// Simulate CPU-intensive operations
function simulateCPUIntensiveOperation(intensity: number): void {
  Sentry.startSpan(
    {
      name: 'cpu.intensive_computation',
      attributes: {
        'test.intensity': intensity,
        'cpu.operation': 'complex_calculations'
      }
    },
    () => {
      const iterations = intensity * 100000
      console.log(`Simulating CPU intensive operation: ${iterations} iterations`)
      
      let result = 0
      const startTime = performance.now()
      
      // Perform complex mathematical operations
      for (let i = 0; i < iterations; i++) {
        result += Math.sqrt(i) * Math.sin(i) * Math.cos(i)
        if (i % 10000 === 0) {
          // Prevent blocking the event loop completely
          if (performance.now() - startTime > 1000) {
            console.warn('CPU operation taking too long, breaking early')
            break
          }
        }
      }
      
      const duration = performance.now() - startTime
      Sentry.setMeasurement('cpu.operation_duration', duration)
      Sentry.setMeasurement('cpu.iterations_completed', iterations)
      
      console.log(`CPU operation completed in ${duration}ms with result: ${result}`)
    }
  )
}

// Simulate a realistic holiday shopping rush scenario
async function simulateHolidayRushScenario(intensity: number): Promise<void> {
  return Sentry.startSpan(
    {
      name: 'holiday_rush.simulation',
      attributes: {
        'test.intensity': intensity,
        'scenario': 'black_friday_peak'
      }
    },
    async () => {
      console.log(`Simulating holiday rush scenario with intensity: ${intensity}`)
      
      // Simulate multiple concurrent operations that happen during peak shopping
      const operations = [
        simulateSlowDatabase(Math.ceil(intensity * 0.8)),
        simulateThirdPartyTimeouts(Math.ceil(intensity * 0.6)),
        new Promise(resolve => {
          simulateMemoryIntensiveOperation(Math.ceil(intensity * 0.4))
          resolve(undefined)
        }),
        new Promise(resolve => {
          simulateCPUIntensiveOperation(Math.ceil(intensity * 0.3))
          resolve(undefined)
        })
      ]
      
      try {
        await Promise.allSettled(operations)
        
        // Add realistic shopping metrics
        Sentry.setMeasurement('holiday_rush.concurrent_users', intensity * 1000)
        Sentry.setMeasurement('holiday_rush.cart_operations_per_second', intensity * 50)
        Sentry.setMeasurement('holiday_rush.search_queries_per_second', intensity * 100)
        
      } catch (error) {
        console.error('Holiday rush simulation encountered errors:', error)
        throw error
      }
    }
  )
}

// Default light load simulation
async function simulateDefaultLoad(): Promise<void> {
  return Sentry.startSpan(
    { name: 'default_load.simulation' },
    async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
      console.log('Default load simulation completed')
    }
  )
}