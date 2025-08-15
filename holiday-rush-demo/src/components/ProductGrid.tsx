'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import { Product, categories } from '@/lib/data'
import { CartManager } from './ShoppingCart'
import * as Sentry from '@sentry/nextjs'

interface ProductGridProps {
  products: Product[]
}

export default function ProductGrid({ products }: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [searchQuery, setSearchQuery] = useState('')

  // Memory leak simulation: Accumulate search data that never gets cleaned up
  const [searchHistory, setSearchHistory] = useState<Array<{
    query: string, 
    timestamp: Date, 
    results: number,
    // Intentionally store large data that accumulates
    heavyData: string[]
  }>>([])

  // Track performance degradation from memory leaks
  const [performanceMetrics, setPerformanceMetrics] = useState<Array<{
    operation: string,
    duration: number,
    memoryUsage: number
  }>>([])

  const simulateMemoryLeak = (searchTerm: string, resultCount: number) => {
    // Create intentionally large arrays that accumulate in memory
    const heavyData = []
    for (let i = 0; i < 1000; i++) {
      heavyData.push(`search_data_${searchTerm}_${i}_${Math.random().toString(36).substring(2, 15)}`)
    }

    // Never clean up this accumulated data (memory leak)
    setSearchHistory(prev => [...prev, {
      query: searchTerm,
      timestamp: new Date(),
      results: resultCount,
      heavyData: heavyData
    }])

    // Simulate performance degradation
    const memoryUsage = searchHistory.length * 1000 + heavyData.length
    
    if (memoryUsage > 50000) { // After significant memory accumulation
      // Track performance degradation in Sentry
      Sentry.addBreadcrumb({
        category: 'performance',
        message: 'Memory leak detected during product search',
        level: 'warning',
        data: {
          memory_usage: memoryUsage,
          search_history_count: searchHistory.length,
          current_search: searchTerm,
          performance_impact: 'high'
        }
      })

      // Capture memory leak as an error
      Sentry.captureException(new Error('Memory leak causing performance degradation in product search'), {
        tags: {
          'memory.leak_type': 'search_history_accumulation',
          'performance.impact': 'high',
          'component': 'product_grid'
        },
        extra: {
          memory_usage_bytes: memoryUsage,
          search_history_entries: searchHistory.length,
          current_search_term: searchTerm,
          leak_source: 'uncleared_search_data'
        }
      })
    }

    // Track performance metrics that degrade over time
    const searchDuration = Math.max(100, memoryUsage / 100) // Slower as memory increases
    setPerformanceMetrics(prev => [...prev, {
      operation: 'search',
      duration: searchDuration,
      memoryUsage: memoryUsage
    }])

    // Send performance data to Sentry
    if (searchDuration > 1000) {
      Sentry.addBreadcrumb({
        category: 'performance',
        message: 'Search performance severely degraded',
        level: 'error',
        data: {
          search_duration: searchDuration,
          memory_usage: memoryUsage,
          search_term: searchTerm
        }
      })
    }
  }

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory)
    }

    // Filter by search query with memory leak simulation
    if (searchQuery) {
      const startTime = performance.now()
      
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      
      const endTime = performance.now()
      const searchDuration = endTime - startTime
      
      // Simulate memory leak on every search
      simulateMemoryLeak(searchQuery, filtered.length)
      
      // Track search performance with Sentry
      Sentry.addBreadcrumb({
        category: 'search',
        message: `Product search completed`,
        level: 'info',
        data: {
          search_term: searchQuery,
          results_count: filtered.length,
          search_duration: searchDuration,
          total_searches: searchHistory.length + 1
        }
      })
    }

    // Sort products
    switch (sortBy) {
      case 'featured':
        return filtered.sort((a, b) => {
          if (a.featured && !b.featured) return -1
          if (!a.featured && b.featured) return 1
          return 0
        })
      case 'price-low':
        return filtered.sort((a, b) => a.price - b.price)
      case 'price-high':
        return filtered.sort((a, b) => b.price - a.price)
      case 'name':
        return filtered.sort((a, b) => a.name.localeCompare(b.name))
      case 'newest':
        return filtered.sort((a, b) => b.id.localeCompare(a.id))
      default:
        return filtered
    }
  }, [products, selectedCategory, sortBy, searchQuery])

  const handleAddToCart = (product: Product) => {
    // Simulate inventory race conditions during holiday rush (15% chance)
    const isInventoryRaceCondition = Math.random() < 0.15
    
    if (isInventoryRaceCondition) {
      // Breadcrumb for inventory race condition
      Sentry.addBreadcrumb({
        category: 'inventory',
        message: 'Inventory race condition detected - item sold out during add to cart',
        level: 'warning',
        data: {
          product_id: product.id,
          product_name: product.name,
          displayed_stock: product.stock,
          race_condition: true,
          concurrent_users: Math.floor(Math.random() * 500) + 100 // Simulate 100-600 concurrent users
        }
      })
      
      // Capture the race condition error
      Sentry.captureException(new Error('Inventory race condition: Product became unavailable during checkout'), {
        tags: {
          'inventory.operation': 'add_to_cart',
          'product.id': product.id,
          'error.type': 'inventory_race_condition'
        },
        extra: {
          product_name: product.name,
          displayed_stock: product.stock,
          actual_stock: 0, // Simulate it went to zero
          concurrent_shoppers: Math.floor(Math.random() * 500) + 100,
          holiday_traffic_spike: true
        }
      })
      
      // Show inventory error feedback
      const button = document.activeElement as HTMLButtonElement
      if (button) {
        const originalText = button.textContent
        button.textContent = 'Sold Out!'
        button.style.backgroundColor = '#ef4444'
        button.style.borderColor = '#dc2626'
        button.disabled = true
        
        setTimeout(() => {
          button.textContent = 'Add to Cart'
          button.style.backgroundColor = ''
          button.style.borderColor = ''
          button.disabled = false
        }, 4000)
      }
      return
    }

    // Simulate holiday rush cart failures (10% chance)
    const isHolidayRushFailure = Math.random() < 0.1
    
    if (isHolidayRushFailure) {
      // Breadcrumb for the failure
      Sentry.addBreadcrumb({
        category: 'cart',
        message: 'Add to cart failed - holiday rush overload',
        level: 'error',
        data: {
          product_id: product.id,
          product_name: product.name,
          failure_reason: 'server_overload',
          traffic_spike: true
        }
      })
      
      // Capture the error
      Sentry.captureException(new Error('Cart service temporarily unavailable during holiday rush'), {
        tags: {
          'cart.operation': 'add_item',
          'product.id': product.id,
          'error.type': 'holiday_rush_overload'
        },
        extra: {
          product_name: product.name,
          product_price: product.price,
          current_stock: product.stock
        }
      })
      
      // Show error feedback to trigger rage clicks
      const button = document.activeElement as HTMLButtonElement
      if (button) {
        const originalText = button.textContent
        button.textContent = 'Failed - Try Again'
        button.style.backgroundColor = '#ef4444'
        button.style.borderColor = '#dc2626'
        
        setTimeout(() => {
          button.textContent = originalText
          button.style.backgroundColor = ''
          button.style.borderColor = ''
        }, 3000)
      }
      return
    }
    
    // Normal successful flow
    CartManager.addItem(product, 1)
    
    // Breadcrumb for successful add
    Sentry.addBreadcrumb({
      category: 'cart',
      message: 'Product added to cart successfully',
      level: 'info',
      data: {
        product_id: product.id,
        product_name: product.name,
        product_price: product.price,
        page: 'product_grid'
      }
    })
    
    // Show success feedback
    const button = document.activeElement as HTMLButtonElement
    if (button) {
      const originalText = button.textContent
      button.textContent = 'Added! ✓'
      button.disabled = true
      setTimeout(() => {
        button.textContent = originalText
        button.disabled = false
      }, 2000)
    }
  }

  return (
    <div className="space-y-8">
      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          <svg
            className="absolute left-3 top-3.5 h-5 w-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>

        {/* Sort Options */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            Showing {filteredAndSortedProducts.length} products
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="featured">Featured First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name A-Z</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filteredAndSortedProducts.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600 mb-6">
            Try adjusting your search or filter criteria
          </p>
          <button
            onClick={() => {
              setSearchQuery('')
              setSelectedCategory('all')
              setSortBy('featured')
            }}
            className="btn-primary"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSortedProducts.map((product) => (
            <div
              key={product.id}
              className="card group animate-fade-in hover:scale-105 transition-transform duration-200"
            >
              {/* Product Image */}
              <div className="relative overflow-hidden">
                <Image
                  src={product.image}
                  alt={product.name}
                  width={400}
                  height={300}
                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  {product.originalPrice && (
                    <span className="badge-sale">
                      {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                    </span>
                  )}
                  {product.featured && (
                    <span className="badge-featured">
                      ⭐ Featured
                    </span>
                  )}
                  {product.stock <= 5 && (
                    <span className="badge bg-orange-100 text-orange-800">
                      Only {product.stock} left
                    </span>
                  )}
                </div>

                {/* Quick View Overlay - Intentionally broken for rage click demo */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <button 
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      
                      // This button is intentionally broken to demonstrate rage clicks
                      // 80% chance it doesn't work
                      const shouldFail = Math.random() < 0.8
                      
                      if (shouldFail) {
                        // Add breadcrumb for broken button click
                        Sentry.addBreadcrumb({
                          category: 'ui',
                          message: 'Quick View button clicked but failed',
                          level: 'warning',
                          data: {
                            product_id: product.id,
                            button_type: 'quick_view',
                            failure_reason: 'modal_service_down'
                          }
                        })
                        
                        // Button appears to be loading but nothing happens
                        const btn = e.currentTarget as HTMLButtonElement
                        const originalText = btn.textContent
                        btn.textContent = 'Loading...'
                        btn.style.opacity = '0.7'
                        
                        setTimeout(() => {
                          btn.textContent = originalText
                          btn.style.opacity = '1'
                          
                          // Capture the rage click scenario after failed attempts
                          Sentry.captureException(new Error('Quick View modal failed to load during holiday traffic'), {
                            tags: {
                              'ui.component': 'quick_view_button',
                              'product.id': product.id,
                              'error.type': 'modal_service_unavailable'
                            },
                            extra: {
                              product_name: product.name,
                              user_frustration_level: 'high'
                            }
                          })
                        }, 2000)
                      } else {
                        // Occasionally works to not make it obvious
                        alert(`Quick View for ${product.name} - This would show product details modal`)
                      }
                    }}
                    className="bg-white text-gray-900 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                  >
                    Quick View
                  </button>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                    {product.description}
                  </p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {product.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Price */}
                <div className="flex items-baseline space-x-2">
                  <span className="text-xl font-bold text-primary-600">
                    ${product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-gray-500 line-through">
                      ${product.originalPrice}
                    </span>
                  )}
                </div>

                {/* Stock Status */}
                <div className="flex items-center justify-between text-sm">
                  <span className={`font-medium ${
                    product.stock > 10 
                      ? 'text-green-600' 
                      : product.stock > 0 
                        ? 'text-orange-600' 
                        : 'text-red-600'
                  }`}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </span>
                  <span className="text-gray-500 capitalize">{product.category}</span>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={product.stock === 0}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors duration-200 ${
                    product.stock === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'btn-primary hover:shadow-lg'
                  }`}
                >
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Load More Button (for pagination simulation) */}
      {filteredAndSortedProducts.length > 12 && (
        <div className="text-center pt-8">
          <button className="btn-secondary">
            Load More Products
          </button>
        </div>
      )}
    </div>
  )
}