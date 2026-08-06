import * as React from 'react'
import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import {
  brand,
  button,
  card,
  container,
  Footer,
  Header,
  heading,
  label,
  LineItems,
  main,
  paragraph,
  small,
  type EmailLineItem,
} from './brand'

interface Props {
  customerName?: string
  orderNumber?: string
  items?: EmailLineItem[]
  eventDate?: string
  arrivalNote?: string
  carrier?: string
  trackingNumber?: string
  trackingUrl?: string
  returnBy?: string
  orderStatusUrl?: string
}

const Email = ({
  customerName,
  orderNumber,
  items,
  eventDate,
  arrivalNote,
  carrier,
  trackingNumber,
  trackingUrl,
  returnBy,
  orderStatusUrl,
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Fleurmore florals have shipped.</Preview>
    <Body style={main}>
      <Header eyebrow="Shipped" />
      <Container style={container}>
        <Text style={heading}>
          {customerName ? `${customerName}, your florals are on the way.` : 'Your florals are on the way.'}
        </Text>
        <Text style={paragraph}>
          Order {orderNumber ? <strong>{orderNumber}</strong> : null} has left the studio.{' '}
          {arrivalNote ?? 'Your pieces are timed to arrive a few days before your event.'}
        </Text>

        <Section style={card}>
          <Text style={label}>Tracking</Text>
          <Text style={{ ...paragraph, margin: '0 0 4px' }}>
            {carrier ? `${carrier} ` : ''}
            {trackingNumber ?? 'Tracking details are in your order status page.'}
          </Text>
          {eventDate ? (
            <Text style={{ ...small, margin: '8px 0 0' }}>Event date: {eventDate}</Text>
          ) : null}
          {returnBy ? (
            <Text style={{ ...small, margin: '4px 0 0' }}>
              Rental return by: {returnBy} &mdash; use the prepaid label inside your crate.
            </Text>
          ) : null}
        </Section>

        <LineItems items={items} />

        <Section style={card}>
          <Text style={label}>When your crate arrives</Text>
          <Text style={{ ...paragraph, margin: '0 0 6px' }}>
            Unbox gently and let the stems rest upright for a few hours &mdash; petals relax back
            into shape on their own.
          </Text>
          <Text style={{ ...paragraph, margin: '0' }}>
            Keep the crate and packing materials. Rentals travel home in the same box with the
            prepaid label.
          </Text>
        </Section>

        <Section style={{ padding: '14px 0 6px' }}>
          <a href={trackingUrl ?? orderStatusUrl ?? `${brand.site}/order-status`} style={button}>
            Track your shipment
          </a>
        </Section>
        <Text style={small}>
          <a href={orderStatusUrl ?? `${brand.site}/order-status`} style={{ color: brand.green }}>
            View full order status
          </a>
        </Text>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    data['orderNumber']
      ? `Order ${data['orderNumber']} has shipped from Fleurmore`
      : 'Your Fleurmore florals have shipped',
  displayName: 'Shipped',
  previewData: {
    customerName: 'Ava',
    orderNumber: '#1042',
    eventDate: 'Saturday, October 10, 2026',
    arrivalNote: 'Arriving 2-5 days before your event date.',
    carrier: 'UPS',
    trackingNumber: '1Z999AA10123456784',
    returnBy: 'Wednesday, October 14, 2026',
    items: [{ title: 'Ivory Garden Cascade Bouquet', quantity: 1, mode: 'rent' }],
  },
} satisfies TemplateEntry
