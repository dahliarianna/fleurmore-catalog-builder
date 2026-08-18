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
  Row,
  small,
  type EmailLineItem,
} from './brand'

interface Props {
  customerName?: string
  orderNumber?: string
  items?: EmailLineItem[]
  eventDate?: string
  arrivalNote?: string
  rentalSubtotal?: string
  purchaseSubtotal?: string
  shipping?: string
  total?: string
  orderStatusUrl?: string
  receiptUrl?: string
}

const Email = ({
  customerName,
  orderNumber,
  items,
  eventDate,
  arrivalNote,
  rentalSubtotal,
  purchaseSubtotal,
  shipping,
  total,
  orderStatusUrl,
  receiptUrl,
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>
      {`Your Fleurmore order ${orderNumber ?? ''} is confirmed — we have started planning your florals.`}
    </Preview>
    <Body style={main}>
      <Header eyebrow="Order confirmed" />
      <Container style={container}>
        <Text style={heading}>
          {customerName ? `Thank you, ${customerName}.` : 'Thank you for your order.'}
        </Text>
        <Text style={paragraph}>
          Your order {orderNumber ? <strong>{orderNumber}</strong> : null} is confirmed. Every
          Fleurmore piece is assembled by hand in our studio, so from here we move into planning,
          then production, then shipping &mdash; and you will hear from us at each step.
        </Text>

        {eventDate ? (
          <Section style={card}>
            <Text style={label}>Your event date</Text>
            <Text style={{ ...paragraph, margin: '0 0 4px', fontSize: '18px' }}>{eventDate}</Text>
            <Text style={{ ...small, margin: '0' }}>
              {arrivalNote ?? 'Your florals are scheduled to arrive well before your event date.'}
            </Text>
          </Section>
        ) : null}

        <LineItems items={items} />

        <Section style={card}>
          <Text style={label}>Summary</Text>
          {rentalSubtotal ? <Row name="Rental fee" value={rentalSubtotal} /> : null}
          {purchaseSubtotal ? <Row name="Purchases" value={purchaseSubtotal} /> : null}
          {shipping ? <Row name="Shipping" value={shipping} /> : null}
          {total ? <Row name="Total charged" value={total} strong /> : null}
        </Section>

        <Section style={{ padding: '14px 0 6px' }}>
          <a href={orderStatusUrl ?? `${brand.site}/order-status`} style={button}>
            Track your order
          </a>
        </Section>
        {receiptUrl ? (
          <Text style={small}>
            <a href={receiptUrl} style={{ color: brand.green }}>
              View your printable receipt
            </a>
          </Text>
        ) : null}
      </Container>
      <Footer />
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    data['orderNumber']
      ? `Your Fleurmore order ${data['orderNumber']} is confirmed`
      : 'Your Fleurmore order is confirmed',
  displayName: 'Order confirmed',
  previewData: {
    customerName: 'Ava',
    orderNumber: '#1042',
    eventDate: 'Saturday, October 10, 2026',
    arrivalNote: 'Arriving 2-5 days before your event date.',
    items: [
      { title: 'Ivory Garden Cascade Bouquet', quantity: 1, price: '$268.00', mode: 'rent' },
      { title: 'Blush Boutonniere', quantity: 4, price: '$96.00', mode: 'buy' },
    ],
    rentalSubtotal: '$268.00',
    purchaseSubtotal: '$96.00',
    shipping: '$0.00',
    total: '$364.00',
  },
} satisfies TemplateEntry
