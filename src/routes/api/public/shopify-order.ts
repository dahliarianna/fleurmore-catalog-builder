import { createFileRoute } from '@tanstack/react-router'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { sendTemplateEmail } from '@/lib/email-templates/send-email'
import { DEPOSIT_RATE } from '@/lib/deposit'

const SITE = 'https://www.fleurmore.com'
const DEPOSIT_TITLE_MATCH = /deposit/i

interface ShopifyLineItem {
  title?: string
  quantity?: number
  price?: string
  properties?: Array<{ name?: string; value?: string }>
}

interface ShopifyAddress {
  first_name?: string
  last_name?: string
  city?: string
  province?: string
  province_code?: string
  zip?: string
  country?: string
  country_code?: string
  phone?: string
}

interface ShopifyOrder {
  id?: number
  financial_status?: string
  fulfillment_status?: string
  created_at?: string
  name?: string
  email?: string
  contact_email?: string
  phone?: string
  tags?: string
  note_attributes?: Array<{ name?: string; value?: string }>
  customer?: { first_name?: string; last_name?: string; email?: string; phone?: string; id?: number }
  billing_address?: ShopifyAddress
  shipping_address?: ShopifyAddress
  client_details?: { user_agent?: string; browser_ip?: string }
  line_items?: ShopifyLineItem[]
  fulfillments?: Array<{
    tracking_company?: string
    tracking_number?: string
    tracking_url?: string
    tracking_urls?: string[]
  }>
  order_status_url?: string
  total_price?: string
  currency?: string
}

function verifySignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header) return false
  const digest = createHmac('sha256', secret).update(rawBody, 'utf8').digest('base64')
  const a = Buffer.from(digest)
  const b = Buffer.from(header)
  return a.length === b.length && timingSafeEqual(a, b)
}

function money(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
}

function attr(order: ShopifyOrder, name: string): string | undefined {
  return order.note_attributes?.find(
    (a) => a.name?.toLowerCase() === name.toLowerCase(),
  )?.value
}

function formatDate(iso?: string): string | undefined {
  if (!iso) return undefined
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return undefined
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function isDepositLine(li: ShopifyLineItem): boolean {
  return DEPOSIT_TITLE_MATCH.test(li.title ?? '')
}

function lineMode(li: ShopifyLineItem): 'rent' | 'buy' {
  const value = li.properties
    ?.find((p) => p.name?.toLowerCase() === 'purchase type')
    ?.value?.toLowerCase()
  return value === 'rental' ? 'rent' : 'buy'
}

function buildContext(order: ShopifyOrder) {
  const currency = order.currency ?? 'USD'
  const productLines = (order.line_items ?? []).filter((li) => !isDepositLine(li))
  const depositLines = (order.line_items ?? []).filter(isDepositLine)

  const items = productLines.map((li) => ({
    title: li.title ?? 'Fleurmore floral',
    quantity: li.quantity ?? 1,
    mode: lineMode(li),
    price: money(parseFloat(li.price ?? '0') * (li.quantity ?? 1), currency),
  }))

  const rentalSubtotal = productLines
    .filter((li) => lineMode(li) === 'rent')
    .reduce((sum, li) => sum + parseFloat(li.price ?? '0') * (li.quantity ?? 1), 0)

  const depositFromLines = depositLines.reduce(
    (sum, li) => sum + parseFloat(li.price ?? '0') * (li.quantity ?? 1),
    0,
  )
  const depositValue = depositFromLines || rentalSubtotal * DEPOSIT_RATE
  const eventDateISO = attr(order, 'Event date')
  const fulfillment = order.fulfillments?.[0]

  return {
    customerName: order.customer?.first_name,
    orderNumber: order.name,
    orderStatusUrl: order.order_status_url ?? `${SITE}/order-status`,
    receiptUrl: `${SITE}/receipt`,
    items,
    hasRental: rentalSubtotal > 0,
    eventDate: formatDate(eventDateISO),
    total: order.total_price ? money(parseFloat(order.total_price), currency) : undefined,
    depositAmount: depositValue > 0 ? money(depositValue, currency) : undefined,
    refundedAmount: depositValue > 0 ? money(depositValue, currency) : undefined,
    carrier: fulfillment?.tracking_company,
    trackingNumber: fulfillment?.tracking_number,
    trackingUrl: fulfillment?.tracking_url ?? fulfillment?.tracking_urls?.[0],
    recipient: order.email ?? order.contact_email ?? order.customer?.email,
  }
}

/** Statuses the portal shows, derived from topic and tags. */
function statusFor(topic: string, order: ShopifyOrder): string {
  const tags = (order.tags ?? '').toLowerCase()
  if (tags.includes('deposit-released')) return 'deposit-released'
  if (topic.startsWith('fulfillments/') || topic === 'orders/fulfilled') return 'shipped'
  if (order.fulfillment_status === 'fulfilled') return 'shipped'
  if (tags.includes('in-production')) return 'in-production'
  return 'confirmed'
}

/** Mirrors the order into the shopper portal so signed-in customers can follow it. */
async function recordOrder(topic: string, order: ShopifyOrder, ctx: ReturnType<typeof buildContext>) {
  const email = ctx.recipient
  const shopifyOrderId = order.id != null ? String(order.id) : order.name
  if (!email || !shopifyOrderId) return 'skipped: no email or order id'

  const parseMoney = (v?: string) => (v ? Number.parseFloat(v) : null)
  const depositLines = (order.line_items ?? []).filter(isDepositLine)
  const deposit = depositLines.reduce(
    (sum, li) => sum + parseFloat(li.price ?? '0') * (li.quantity ?? 1),
    0,
  )

  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { error } = await supabaseAdmin.from('orders').upsert(
    {
      shopify_order_id: shopifyOrderId,
      order_number: order.name ?? null,
      email,
      status: statusFor(topic, order),
      financial_status: order.financial_status ?? null,
      fulfillment_status: order.fulfillment_status ?? null,
      tracking_url: ctx.trackingUrl ?? null,
      tracking_number: ctx.trackingNumber ?? null,
      carrier: ctx.carrier ?? null,
      order_status_url: order.order_status_url ?? null,
      currency: order.currency ?? 'USD',
      total: parseMoney(order.total_price),
      deposit_amount: deposit > 0 ? deposit : null,
      deposit_state: (order.tags ?? '').toLowerCase().includes('deposit-released')
        ? 'released'
        : deposit > 0
          ? 'held'
          : null,
      event_date: attr(order, 'Event date') ?? null,
      items: (order.line_items ?? [])
        .filter((li) => !isDepositLine(li))
        .map((li) => ({ title: li.title, quantity: li.quantity ?? 1, mode: lineMode(li) })),
      placed_at: order.created_at ?? new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'shopify_order_id' },
  )
  return error ? `failed: ${error.message}` : 'recorded'
}

/** Decides which branded email a Shopify webhook should trigger. */
function templateFor(topic: string, order: ShopifyOrder): string | null {
  const tags = (order.tags ?? '').toLowerCase()
  if (topic === 'orders/create' || topic === 'orders/paid') return 'order-confirmed'
  if (topic.startsWith('fulfillments/') || topic === 'orders/fulfilled') return 'shipped'
  if (topic === 'orders/updated') {
    if (tags.includes('deposit-released') || tags.includes('deposit-deducted'))
      return 'deposit-released'
    if (tags.includes('in-production')) return 'in-production'
    return null
  }
  return null
}

/**
 * Server-side Purchase for Meta's Conversions API, built from the Shopify order —
 * the only place that holds full billing details. Deduplicates against the browser
 * Purchase through the `_meta_event_id` cart attribute set at checkout.
 */
async function sendMetaPurchase(order: ShopifyOrder): Promise<string> {
  const value = order.total_price ? parseFloat(order.total_price) : NaN
  if (!Number.isFinite(value)) return 'skipped: no order total'

  const eventId = attr(order, '_meta_event_id') || `order-${order.id ?? order.name}`
  const address = order.shipping_address ?? order.billing_address ?? {}
  const products = (order.line_items ?? []).filter((li) => !isDepositLine(li))

  const { sendMetaEvent } = await import('@/lib/meta-capi.server')
  const result = await sendMetaEvent(
    {
      eventName: 'Purchase',
      eventId,
      eventSourceUrl: `${SITE}/receipt`,
      customData: {
        value,
        currency: order.currency ?? 'USD',
        num_items: products.reduce((n, li) => n + (li.quantity ?? 1), 0),
        content_type: 'product',
        contents: products.map((li) => ({
          id: li.title ?? 'product',
          quantity: li.quantity ?? 1,
          item_price: li.price ? parseFloat(li.price) : undefined,
        })),
      },
      customer: {
        ...(order.email || order.contact_email || order.customer?.email
          ? { email: (order.email ?? order.contact_email ?? order.customer?.email)! }
          : {}),
        ...(order.phone || order.customer?.phone || address.phone
          ? { phone: (order.phone ?? order.customer?.phone ?? address.phone)! }
          : {}),
        ...(address.first_name || order.customer?.first_name
          ? { firstName: (address.first_name ?? order.customer?.first_name)! }
          : {}),
        ...(address.last_name || order.customer?.last_name
          ? { lastName: (address.last_name ?? order.customer?.last_name)! }
          : {}),
        ...(address.city ? { city: address.city } : {}),
        ...(address.province_code || address.province
          ? { state: (address.province_code ?? address.province)! }
          : {}),
        ...(address.zip ? { zip: address.zip } : {}),
        ...(address.country_code || address.country
          ? { country: (address.country_code ?? address.country)! }
          : {}),
        ...(order.customer?.id ? { externalId: String(order.customer.id) } : {}),
      },
    },
    {
      host: 'www.fleurmore.com',
      ...(attr(order, '_fbp') ? { fbp: attr(order, '_fbp')! } : {}),
      ...(attr(order, '_fbc') ? { fbc: attr(order, '_fbc')! } : {}),
      ...(order.client_details?.browser_ip
        ? { remoteAddress: order.client_details.browser_ip }
        : {}),
      ...(order.client_details?.user_agent
        ? { userAgent: order.client_details.user_agent }
        : {}),
    },
  )
  return result.ok ? `sent event_id=${eventId}` : `failed: ${result.reason}`
}


export const Route = createFileRoute('/api/public/shopify-order')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const topic = (request.headers.get('x-shopify-topic') ?? '').toLowerCase()
        const shopDomain = request.headers.get('x-shopify-shop-domain') ?? 'unknown-shop'
        const webhookId = request.headers.get('x-shopify-webhook-id') ?? 'no-id'
        const tag = `[shopify-webhook] topic=${topic || 'missing'} shop=${shopDomain} id=${webhookId}`

        console.log(`${tag} received`)

        const secret = process.env['SHOPIFY_WEBHOOK_SECRET']
        if (!secret) {
          console.error(`${tag} rejected: SHOPIFY_WEBHOOK_SECRET is not configured`)
          return new Response('Server configuration error', { status: 500 })
        }

        const rawBody = await request.text()
        if (!verifySignature(rawBody, request.headers.get('x-shopify-hmac-sha256'), secret)) {
          console.warn(
            `${tag} rejected: signature verification failed (stored secret does not match this store's signing key)`,
          )
          return new Response('Invalid signature', { status: 401 })
        }

        console.log(`${tag} signature verified`)

        let payload: ShopifyOrder
        try {
          payload = JSON.parse(rawBody)
        } catch {
          console.warn(`${tag} rejected: body was not valid JSON`)
          return new Response('Invalid payload', { status: 400 })
        }

        // Fulfillment webhooks nest the order id but carry tracking at the root.
        const order: ShopifyOrder =
          topic.startsWith('fulfillments/') && !payload.line_items
            ? { ...payload, fulfillments: [payload as any] }
            : payload

        const orderRef = order.name ?? (order.id != null ? `id:${order.id}` : 'unknown-order')

        const recordCtx = buildContext(order)
        try {
          const outcome = await recordOrder(topic, order, recordCtx)
          console.log(`${tag} order=${orderRef} portal=${outcome}`)
        } catch (error) {
          console.error(`${tag} order=${orderRef} portal record failed:`, error)
        }

        if (topic === 'orders/create' || topic === 'orders/paid') {
          try {
            const capi = await sendMetaPurchase(order)
            console.log(`${tag} order=${orderRef} meta-capi=${capi}`)
          } catch (error) {
            console.error(`${tag} order=${orderRef} meta-capi failed:`, error)
          }
        }



        const templateName = templateFor(topic, order)
        if (!templateName) {
          console.log(`${tag} order=${orderRef} ignored: no template maps to this topic/tags`)
          return new Response('ignored', { status: 200 })
        }

        const ctx = recordCtx
        if (!ctx.recipient) {
          console.log(
            `${tag} order=${orderRef} template=${templateName} ignored: no recipient email on order`,
          )
          return new Response('no recipient', { status: 200 })
        }

        // Deposit emails only make sense for orders that contained a rental.
        if (templateName === 'deposit-released' && !ctx.hasRental && !ctx.depositAmount) {
          console.log(
            `${tag} order=${orderRef} template=${templateName} ignored: order has no rental or deposit`,
          )
          return new Response('ignored', { status: 200 })
        }

        const { recipient, hasRental, ...templateData } = ctx
        const idempotencyKey = `${templateName}:${order.id ?? order.name ?? 'unknown'}`

        console.log(`${tag} order=${orderRef} sending template=${templateName}`)

        try {
          const result = await sendTemplateEmail(templateName, recipient, {
            templateData,
            idempotencyKey,
          })
          console.log(
            `${tag} order=${orderRef} template=${templateName} outcome=${
              result.sent ? 'sent' : `not-sent (${result.reason})`
            }`,
          )
          return new Response(result.sent ? 'sent' : result.reason, { status: 200 })
        } catch (error) {
          console.error(`${tag} order=${orderRef} template=${templateName} send failed:`, error)
          return new Response('send failed', { status: 500 })
        }
      },
    },
  },
})
