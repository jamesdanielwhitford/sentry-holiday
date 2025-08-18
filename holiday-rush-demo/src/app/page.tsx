'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { getFeaturedProducts } from '@/lib/data'
import { CartManager } from '@/components/ShoppingCart'
import PageSpeedMonitor from '@/components/PageSpeedMonitor'
import * as Sentry from '@sentry/nextjs'

export default function HomePage() {
  const featuredProducts = getFeaturedProducts()
  const [pageLoadTime, setPageLoadTime] = useState<number | null>(null)
  const [imageLoadTimes, setImageLoadTimes] = useState<Record<string, number>>({})
  
  // Track page load performance
  useEffect(() => {
    const startTime = performance.now()
    
    // Track when the page finishes loading
    const handleLoad = () => {
      const loadTime = performance.now() - startTime
      setPageLoadTime(loadTime)
      
      // Send to Sentry
      Sentry.setMeasurement('homepage.load_time', loadTime)
      
      if (loadTime > 2000) {
        Sentry.addBreadcrumb({
          message: 'Slow homepage load detected',
          level: 'warning',
          data: {
            loadTime,
            threshold: 2000
          }
        })
      }
    }
    
    // If already loaded
    if (document.readyState === 'complete') {
      handleLoad()
    } else {
      window.addEventListener('load', handleLoad)
      return () => window.removeEventListener('load', handleLoad)
    }
  }, [])
  
  const handleAddToCart = (productId: string) => {
    return Sentry.startSpan(
      {
        name: 'Homepage.add_to_cart',
        attributes: {
          'product.id': productId,
          'component': 'homepage_featured'
        }
      },
      () => {
        const product = featuredProducts.find(p => p.id === productId)
        if (product) {
          CartManager.addItem(product, 1)
          
          // Track cart addition
          Sentry.addBreadcrumb({
            message: 'Product added to cart from homepage',
            level: 'info',
            data: {
              productId,
              productName: product.name,
              source: 'featured_products'
            }
          })
        }
      }
    )
  }
  
  // Track image loading performance for LCP optimization
  const handleImageLoad = (productId: string, startTime: number) => {
    const loadTime = performance.now() - startTime
    setImageLoadTimes(prev => ({
      ...prev,
      [productId]: loadTime
    }))
    
    // Track slow image loads that affect LCP
    if (loadTime > 1000) {
      Sentry.addBreadcrumb({
        message: 'Slow image load detected',
        level: 'warning',
        data: {
          productId,
          loadTime,
          imageType: 'featured_product'
        }
      })
    }
  }
  
  const handleImageError = (productId: string) => {
    Sentry.captureException(new Error(`Failed to load featured product image: ${productId}`), {
      tags: {
        component: 'homepage',
        error_type: 'image_load_failure'
      }
    })
  }

  return (
    <div className="space-y-16 pb-16">
      {/* Page Speed Monitor - Development/Demo Tool */}
      {process.env.NODE_ENV === 'development' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <PageSpeedMonitor />
        </div>
      )}
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 to-holiday-green text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-shadow">
            Holiday Rush is Here! 🎁
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-95">
            Discover magical gifts and festive essentials for everyone on your list. 
            Fast shipping, amazing deals, and holiday joy delivered to your door.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/products" 
              className="btn-primary inline-flex items-center justify-center bg-white text-primary-600 hover:bg-gray-100"
            >
              Shop All Products
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <button className="btn-secondary border-white text-white hover:bg-white hover:text-primary-600">
              View Holiday Deals
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-holiday-green rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Best Prices</h3>
            <p className="text-gray-600">Competitive prices on all holiday essentials with special seasonal discounts</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Fast Shipping</h3>
            <p className="text-gray-600">Get your holiday gifts delivered quickly with our express shipping options</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-holiday-gold rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Quality Guaranteed</h3>
            <p className="text-gray-600">Premium quality products with hassle-free returns and customer satisfaction</p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Featured Holiday Products ⭐
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Handpicked favorites that are flying off our shelves. Don't miss out on these popular picks!
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {featuredProducts.map((product, index) => {
            const imageStartTime = performance.now()
            return (
              <div key={product.id} className="card group">
                <div className="relative">
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={400}
                    height={400}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    priority={index === 0} // Prioritize first image for LCP optimization
                    onLoad={() => handleImageLoad(product.id, imageStartTime)}
                    onError={() => handleImageError(product.id)}
                    placeholder="blur"
                    blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
                  />
                  {product.originalPrice && (
                    <span className="absolute top-3 left-3 badge-sale">
                      Save ${(product.originalPrice - product.price).toFixed(2)}
                    </span>
                  )}
                  <span className="absolute top-3 right-3 badge-featured">
                    Featured
                  </span>
                  
                  {/* Performance indicator for development */}
                  {process.env.NODE_ENV === 'development' && imageLoadTimes[product.id] && (
                    <span className="absolute bottom-3 left-3 text-xs bg-black/50 text-white px-2 py-1 rounded">
                      {Math.round(imageLoadTimes[product.id])}ms
                    </span>
                  )}
                </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2 group-hover:text-primary-600 transition-colors">
                  {product.name}
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-primary-600">${product.price}</span>
                    {product.originalPrice && (
                      <span className="text-lg text-gray-400 line-through">${product.originalPrice}</span>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">{product.stock} in stock</span>
                </div>
                <button 
                  onClick={() => handleAddToCart(product.id)}
                  className="w-full btn-primary"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center">
          <Link href="/products" className="btn-secondary inline-flex items-center">
            View All Products
            <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="bg-gradient-to-r from-primary-50 to-holiday-green/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Stay Updated on Holiday Deals 📧
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Be the first to know about new arrivals, exclusive discounts, and special holiday promotions.
            </p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="input-field flex-1"
                required
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                Subscribe Now
              </button>
            </form>
            <p className="text-sm text-gray-500 mt-4">
              No spam, unsubscribe at any time. We respect your privacy.
            </p>
          </div>
        </div>
      </section>
      
      {/* Performance Footer - Development Only */}
      {process.env.NODE_ENV === 'development' && pageLoadTime && (
        <div className="bg-gray-100 border-t">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Page Load Time: {Math.round(pageLoadTime)}ms</span>
              <span>Images Loaded: {Object.keys(imageLoadTimes).length}</span>
              <span>
                Avg Image Load: {
                  Object.keys(imageLoadTimes).length > 0 
                    ? Math.round(Object.values(imageLoadTimes).reduce((a, b) => a + b, 0) / Object.values(imageLoadTimes).length)
                    : 0
                }ms
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}