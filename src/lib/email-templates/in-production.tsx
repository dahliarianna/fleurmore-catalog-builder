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
  shipWindow?: string
  orderStatusUrl?: string
}

const Email = ({
  customerName,
  orderNumber,
  items,
  eventDate,
  shipWindow,
  orderStatusUrl,
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Fleurmore florals are in production.</Preview>
    <Body style={main}>
      <Header eyebrow="In production" />
      <Container style={container}>
        <Text style={heading}>
          {customerName ? `${customerName}, your florals are in the studio.` : 'Your florals are in the studio.'}
        </Text>
        <Text style={paragraph}>
          Order {orderNumber ? <strong>{orderNumber}</strong> : null} has moved into production. Our
          florists are wiring stems, shaping silhouettes and finishing ribbon work by hand &mdash;
          this is the stage where your pieces truly become yours.
        </Text>

        <Section style={card}>
          {eventDate ? (
            <>
              <Text style={label}>Your event date</Text>
              <Text style={{ ...paragraph, margin: '0 0 12px', fontSize: '18px' }}>{eventDate}</Text>
            </>
          ) : null}
          <Text style={label}>Expected to ship</Text>
          <Text style={{ ...paragraph, margin: '0' }}>
            {shipWindow ?? 'In time to arrive comfortably before your event date.'}
          </Text>
        </Section>

        <LineItems items={items} />

        <Text style={small}>
          Nothing is needed from you right now. If your event date or shipping address has changed,
          reply to this email as soon as possible &mdash; changes are easiest before your pieces
          leave the studio.
        </Text>

        <Section style={{ padding: '14px 0 6px' }}>
          <a href={orderStatusUrl ?? `${brand.site}/order-status`} style={button}>
            View production status
          </a>
        </Section>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    data['orderNumber']
      ? `Order ${data['orderNumber']} is in production at Fleurmore`
      : 'Your Fleurmore florals are in production',
  displayName: 'In production',
  previewData: {
    customerName: 'Ava',
    orderNumber: '#1042',
    eventDate: 'Saturday, October 10, 2026',
    shipWindow: 'Between September 28 and October 3',
    items: [{ title: 'Ivory Garden Cascade Bouquet', quantity: 1, mode: 'rent' }],
  },
} satisfies TemplateEntry
