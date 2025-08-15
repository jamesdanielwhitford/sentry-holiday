import { NextRequest, NextResponse } from 'next/server'
import { validateCouponCode, calculateDiscount } from '@/lib/data'
import * as Sentry from '@sentry/nextjs'

interface CheckoutRequest {
  cart: Array<{
    id: string
    name: string
    price: number
    quantity: number
  }>
  shippingInfo: {
    firstName: string
    lastName: string
    email: string
    phone?: string
    address: string
    apartment?: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  paymentInfo: {
    cardNumber: string
    expiryMonth: string
    expiryYear: string
    cvv: string
    nameOnCard: string
    billingAddress?: string
    billingCity?: string
    billingState?: string
    billingZipCode?: string
    sameAsShipping: boolean
  }
  couponCode?: string
  sessionId?: string
}

// Simulate order storage (in a real app, this would use a database)
const orders: Record<string, any> = {}

export async function POST(request: NextRequest) {
  return await Sentry.startSpan({ name: 'checkout-process', op: 'http.server' }, async (span) => {
    try {
      // Add checkout context for better monitoring
      Sentry.setTag('operation', 'checkout')
      span.setAttributes({
        'checkout.step': 'processing',
        'user.session': request.headers.get('x-session-id') || 'anonymous'
      })

      const body: CheckoutRequest = await request.json()
    
    // Validate required fields
    if (!body.cart || body.cart.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      )
    }

    if (!body.shippingInfo || !body.paymentInfo) {
      return NextResponse.json(
        { error: 'Shipping and payment information required' },
        { status: 400 }
      )
    }

    // Validate shipping info
    const requiredShippingFields = ['firstName', 'lastName', 'email', 'address', 'city', 'state', 'zipCode']
    for (const field of requiredShippingFields) {
      if (!body.shippingInfo[field as keyof typeof body.shippingInfo]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Validate payment info
    const requiredPaymentFields = ['cardNumber', 'expiryMonth', 'expiryYear', 'cvv', 'nameOnCard']
    for (const field of requiredPaymentFields) {
      if (!body.paymentInfo[field as keyof typeof body.paymentInfo]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(body.shippingInfo.email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate ZIP code
    const zipRegex = /^\d{5}(-\d{4})?$/
    if (!zipRegex.test(body.shippingInfo.zipCode)) {
      return NextResponse.json(
        { error: 'Invalid ZIP code format' },
        { status: 400 }
      )
    }

    // Calculate order totals with performance tracking
    const subtotal = await Sentry.startSpan({ name: 'calculate-order-total', op: 'calculation' }, async () => {
      return body.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    })
    
    const tax = subtotal * 0.08 // 8% tax
    const shipping = subtotal > 50 ? 0 : 9.99

    let discount = 0
    let appliedCoupon = null

    // Validate and apply coupon if provided
    if (body.couponCode) {
      const couponResult = await Sentry.startSpan({ name: 'validate-coupon', op: 'validation' }, async (couponSpan) => {
        couponSpan.setAttributes({
          'coupon.code': body.couponCode,
          'order.subtotal': subtotal
        })
        
        const coupon = validateCouponCode(body.couponCode, subtotal)
        if (coupon) {
          const calculatedDiscount = calculateDiscount(coupon, subtotal)
          return { coupon, discount: calculatedDiscount }
        }
        return null
      })
      
      if (couponResult) {
        discount = couponResult.discount
        appliedCoupon = couponResult.coupon
      } else {
        span.setStatus({ code: 2, message: 'Invalid coupon code' })
        return NextResponse.json(
          { error: 'Invalid or expired coupon code' },
          { status: 400 }
        )
      }
    }

    const total = subtotal + tax + shipping - discount

    // Simulate payment processing with span tracking
    const paymentResult = await Sentry.startSpan({ name: 'process-payment', op: 'payment' }, async (paymentSpan) => {
      paymentSpan.setAttributes({
        'payment.amount': total,
        'payment.method': 'credit_card',
        'payment.currency': 'USD'
      })
      
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Simulate payment processing (in a real app, integrate with Stripe, PayPal, etc.)
      const paymentSuccessful = Math.random() > 0.05 // 95% success rate
      
      paymentSpan.setAttributes({
        'payment.success': paymentSuccessful
      })
      
      return paymentSuccessful
    })

    if (!paymentResult) {
      span.setStatus({ code: 2, message: 'Payment failed' })
      Sentry.captureException(new Error('Payment processing failed'), {
        tags: {
          'payment.failure_reason': 'gateway_timeout',
          'order.total': total
        }
      })
      
      return NextResponse.json(
        { 
          error: 'Payment processing failed. Please check your payment details and try again.',
          code: 'PAYMENT_FAILED'
        },
        { status: 402 }
      )
    }

    // Simulate inventory race conditions during checkout (20% chance during holiday rush)
    const hasInventoryRaceCondition = Math.random() < 0.2
    
    if (hasInventoryRaceCondition) {
      // Pick a random item from the cart that "went out of stock"
      const randomItem = body.cart[Math.floor(Math.random() * body.cart.length)]
      
      Sentry.addBreadcrumb({
        category: 'inventory',
        message: 'Inventory race condition during checkout',
        level: 'error',
        data: {
          affected_product: randomItem.name,
          product_id: randomItem.id,
          requested_quantity: randomItem.quantity,
          concurrent_checkouts: Math.floor(Math.random() * 50) + 10
        }
      })
      
      Sentry.captureException(new Error('Checkout failed: Item became unavailable due to concurrent purchases'), {
        tags: {
          'inventory.race_condition': true,
          'checkout.step': 'inventory_check',
          'product.id': randomItem.id
        },
        extra: {
          affected_item: randomItem.name,
          cart_items: body.cart.length,
          order_total: total,
          concurrent_users: Math.floor(Math.random() * 50) + 10
        }
      })
      
      span.setStatus({ code: 2, message: 'Inventory unavailable' })
      
      return NextResponse.json(
        { 
          error: `Sorry! "${randomItem.name}" just went out of stock due to high holiday demand. Please remove it from your cart and try again.`,
          code: 'INVENTORY_RACE_CONDITION',
          affected_item: {
            id: randomItem.id,
            name: randomItem.name,
            requested_quantity: randomItem.quantity
          }
        },
        { status: 409 } // Conflict status for race condition
      )
    }

    // Generate order ID
    const orderId = `HRD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Create order record with database simulation span
    const order = await Sentry.startSpan({ name: 'create-order-record', op: 'db.create' }, async (dbSpan) => {
      dbSpan.setAttributes({
        'db.operation': 'insert',
        'order.id': orderId,
        'order.item_count': body.cart.length,
        'order.total': total
      })
      
      const orderData = {
        id: orderId,
        status: 'confirmed',
        items: body.cart,
        shippingInfo: body.shippingInfo,
        paymentInfo: {
          // Only store last 4 digits of card for security
          cardLast4: body.paymentInfo.cardNumber.slice(-4),
          nameOnCard: body.paymentInfo.nameOnCard
        },
        pricing: {
          subtotal,
          tax,
          shipping,
          discount,
          total
        },
        appliedCoupon,
        createdAt: new Date().toISOString(),
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() // 5 days from now
      }
      
      // Store order (in production, save to database)
      orders[orderId] = orderData
      
      return orderData
    })

    // Track successful checkout completion
    span.setAttributes({
      'checkout.success': true,
      'order.id': orderId,
      'order.total': total,
      'order.item_count': body.cart.length
    })

    // In a real application, you would:
    // 1. Send confirmation email
    // 2. Update inventory
    // 3. Create shipping label
    // 4. Send notifications to fulfillment team

    return NextResponse.json({
      success: true,
      order: {
        id: orderId,
        status: order.status,
        total: order.pricing.total,
        estimatedDelivery: order.estimatedDelivery
      },
      message: 'Order placed successfully'
    })

    } catch (error) {
      console.error('Checkout error:', error)
      
      // Capture error with context
      Sentry.captureException(error, {
        tags: {
          'operation': 'checkout',
          'error.type': 'checkout_failure'
        },
        extra: {
          'cart_items': body?.cart?.length || 0,
          'has_coupon': !!body?.couponCode
        }
      })
      
      span.setStatus({ code: 2, message: 'Checkout error' })
      
      return NextResponse.json(
        { 
          error: 'Internal server error during checkout',
          code: 'CHECKOUT_ERROR'
        },
        { status: 500 }
      )
    }
  })
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    const order = orders[orderId]
    
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ order })
  } catch (error) {
    console.error('Order lookup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Health check endpoint for checkout service
export async function HEAD() {
  return new NextResponse(null, { status: 200 })
}