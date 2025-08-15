import { NextRequest, NextResponse } from 'next/server'
import { products, getProductById, getFeaturedProducts, getProductsByCategory } from '@/lib/data'
import * as Sentry from '@sentry/nextjs'

export async function GET(request: NextRequest) {
  return await Sentry.startSpan({ name: 'products-api', op: 'http.server' }, async (span) => {
    try {
      const { searchParams } = new URL(request.url)
      const category = searchParams.get('category')
      const featured = searchParams.get('featured')
      const id = searchParams.get('id')
      const search = searchParams.get('search')
      const limit = searchParams.get('limit')
      const offset = searchParams.get('offset')

      // Add request context
      span.setAttributes({
        'http.request.category': category || 'all',
        'http.request.search': search || 'none',
        'http.request.featured': featured === 'true'
      })

      // Simulate holiday traffic spike performance degradation
      const isHolidayRushHour = Math.random() < 0.3 // 30% chance of slow response
      if (isHolidayRushHour) {
        const delay = Math.random() * 3000 + 1000 // 1-4 second delay
        await Sentry.startSpan({ name: 'holiday-traffic-delay', op: 'db.query' }, async (dbSpan) => {
          dbSpan.setAttributes({
            'db.delay': delay,
            'traffic.type': 'holiday_spike',
            'server.load': 'high'
          })
          await new Promise(resolve => setTimeout(resolve, delay))
        })
      }

      // Get single product by ID with potential slow lookup
      if (id) {
        const product = await Sentry.startSpan({ name: 'fetch-product-by-id', op: 'db.query' }, async (dbSpan) => {
          dbSpan.setAttributes({ 'product.id': id })
          
          // Simulate slow database query during high traffic
          if (Math.random() < 0.2) { // 20% chance of slow query
            const queryDelay = Math.random() * 2000 + 500 // 0.5-2.5 second delay
            dbSpan.setAttributes({ 'db.slow_query': true, 'db.query_time': queryDelay })
            await new Promise(resolve => setTimeout(resolve, queryDelay))
          }
          
          return getProductById(id)
        })

        if (!product) {
          span.setStatus({ code: 2, message: 'Product not found' })
          return NextResponse.json(
            { error: 'Product not found' },
            { status: 404 }
          )
        }
        return NextResponse.json({ product })
      }

      let filteredProducts = products

      // Filter by category with simulated slow filter
      if (category && category !== 'all') {
        filteredProducts = await Sentry.startSpan({ name: 'filter-by-category', op: 'processing' }, async (filterSpan) => {
          filterSpan.setAttributes({ 'filter.category': category })
          
          // Simulate slow category filtering during peak load
          if (Math.random() < 0.15) { // 15% chance of slow filtering
            const filterDelay = Math.random() * 1500 + 200 // 0.2-1.7 second delay
            filterSpan.setAttributes({ 'processing.slow': true, 'processing.delay': filterDelay })
            await new Promise(resolve => setTimeout(resolve, filterDelay))
          }
          
          return getProductsByCategory(category)
        })
      }

      // Filter featured products
      if (featured === 'true') {
        filteredProducts = getFeaturedProducts()
      }

      // Search products with performance tracking
      if (search) {
        filteredProducts = await Sentry.startSpan({ name: 'search-products', op: 'search' }, async (searchSpan) => {
          searchSpan.setAttributes({ 'search.term': search, 'search.product_count': filteredProducts.length })
          
          const searchTerm = search.toLowerCase()
          const results = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.tags.some(tag => tag.toLowerCase().includes(searchTerm))
          )
          
          searchSpan.setAttributes({ 'search.results_count': results.length })
          return results
        })
      }

      // Apply pagination
      const startIndex = offset ? parseInt(offset) : 0
      const endIndex = limit ? startIndex + parseInt(limit) : filteredProducts.length
      const paginatedProducts = filteredProducts.slice(startIndex, endIndex)

      span.setAttributes({
        'response.total_products': filteredProducts.length,
        'response.returned_products': paginatedProducts.length,
        'pagination.offset': startIndex
      })

      return NextResponse.json({
        products: paginatedProducts,
        total: filteredProducts.length,
        count: paginatedProducts.length,
        offset: startIndex,
        hasMore: endIndex < filteredProducts.length
      })
    }
    } catch (error) {
      console.error('Products API error:', error)
      
      // Capture error with context
      Sentry.captureException(error, {
        tags: {
          'operation': 'products-api',
          'api.endpoint': '/api/products'
        }
      })
      
      span.setStatus({ code: 2, message: 'Internal server error' })
      
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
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