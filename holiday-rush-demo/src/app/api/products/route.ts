import { NextRequest, NextResponse } from 'next/server'
import { products, getProductById, getFeaturedProducts, getProductsByCategory } from '@/lib/data'
import * as Sentry from '@sentry/nextjs'

// Simulate slow database query for performance testing
async function simulateSlowDatabaseQuery(operation: string, duration: number = 100): Promise<void> {
  return Sentry.startSpan(
    { 
      name: `db.${operation}`,
      attributes: {
        'db.operation': operation,
        'db.name': 'holiday_products',
        'db.collection.name': 'products'
      }
    },
    async () => {
      // Simulate variable database response times under load
      const delay = Math.random() > 0.8 ? duration * 5 : duration
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  )
}

// Simulate third-party service calls (inventory, pricing, recommendations)
async function simulateThirdPartyService(service: string, timeout: number = 200): Promise<any> {
  return Sentry.startSpan(
    {
      name: `http.client.${service}`,
      attributes: {
        'http.method': 'GET',
        'http.url': `https://api.${service}.com/data`,
        'http.status_code': 200
      }
    },
    async () => {
      // Simulate occasional service timeouts during high traffic
      const shouldTimeout = Math.random() > 0.9
      if (shouldTimeout) {
        await new Promise(resolve => setTimeout(resolve, timeout * 10))
        throw new Error(`${service} service timeout`)
      }
      await new Promise(resolve => setTimeout(resolve, timeout))
      return { status: 'success', data: {} }
    }
  )
}

// Simulate memory-intensive recommendation algorithm
function simulateRecommendationEngine(productCount: number): void {
  Sentry.startSpan(
    {
      name: 'recommendation.calculate',
      attributes: {
        'recommendation.product_count': productCount,
        'recommendation.algorithm': 'collaborative_filtering'
      }
    },
    () => {
      // Simulate memory-intensive computation that gets worse with more products
      const memoryIntensiveArray = new Array(productCount * 1000).fill(0).map((_, i) => ({
        similarity: Math.random(),
        productId: i,
        score: Math.random() * 100
      }))
      
      // Sort by score (CPU intensive operation)
      memoryIntensiveArray.sort((a, b) => b.score - a.score)
      
      // Cleanup to prevent actual memory leak
      memoryIntensiveArray.length = 0
    }
  )
}

export async function GET(request: NextRequest) {
  return Sentry.startSpan(
    { 
      name: 'GET /api/products',
      attributes: {
        'http.method': 'GET',
        'http.route': '/api/products'
      }
    },
    async () => {
      try {
        const { searchParams } = new URL(request.url)
        const category = searchParams.get('category')
        const featured = searchParams.get('featured')
        const id = searchParams.get('id')
        const search = searchParams.get('search')
        const limit = searchParams.get('limit')
        const offset = searchParams.get('offset')
        
        // Add request context to Sentry
        Sentry.setContext('request_params', {
          category,
          featured,
          id,
          search,
          limit,
          offset
        })

        // Get single product by ID
        if (id) {
          await simulateSlowDatabaseQuery('product.findById', 50)
          const product = getProductById(id)
          if (!product) {
            return NextResponse.json(
              { error: 'Product not found' },
              { status: 404 }
            )
          }
          
          // Simulate inventory check with third-party service
          try {
            await simulateThirdPartyService('inventory', 100)
          } catch (error) {
            Sentry.captureException(error)
            console.warn('Inventory service unavailable, using cached data')
          }
          
          return NextResponse.json({ product })
        }

        // Simulate database query for products list
        await simulateSlowDatabaseQuery('products.findMany', 150)
        let filteredProducts = products

        // Filter by category
        if (category && category !== 'all') {
          await simulateSlowDatabaseQuery('products.findByCategory', 80)
          filteredProducts = getProductsByCategory(category)
        }

        // Filter featured products
        if (featured === 'true') {
          await simulateSlowDatabaseQuery('products.findFeatured', 60)
          filteredProducts = getFeaturedProducts()
        }

        // Search products with database query simulation
        if (search) {
          await simulateSlowDatabaseQuery('products.search', 200)
          const searchTerm = search.toLowerCase()
          filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.tags.some(tag => tag.toLowerCase().includes(searchTerm))
          )
        }

        // Run recommendation engine for product suggestions (memory intensive)
        if (filteredProducts.length > 0) {
          simulateRecommendationEngine(filteredProducts.length)
        }

        // Simulate pricing service check
        try {
          await simulateThirdPartyService('pricing', 150)
        } catch (error) {
          Sentry.captureException(error)
          console.warn('Pricing service unavailable, using default prices')
        }

        // Apply pagination
        const startIndex = offset ? parseInt(offset) : 0
        const endIndex = limit ? startIndex + parseInt(limit) : filteredProducts.length
        const paginatedProducts = filteredProducts.slice(startIndex, endIndex)

        // Add performance metrics to response
        Sentry.setMeasurement('products.returned', paginatedProducts.length)
        Sentry.setMeasurement('products.total', filteredProducts.length)

        return NextResponse.json({
          products: paginatedProducts,
          total: filteredProducts.length,
          count: paginatedProducts.length,
          offset: startIndex,
          hasMore: endIndex < filteredProducts.length
        })
      } catch (error) {
        Sentry.captureException(error)
        console.error('Products API error:', error)
        return NextResponse.json(
          { error: 'Internal server error' },
          { status: 500 }
        )
      }
    }
  )
}

export async function POST(request: NextRequest) {
  try {
    // This would be used for admin operations to add new products
    // For now, return method not allowed
    return NextResponse.json(
      { error: 'Method not implemented' },
      { status: 501 }
    )
  } catch (error) {
    console.error('Products POST error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}