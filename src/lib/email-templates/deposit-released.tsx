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
  main,
  paragraph,
  Row,
  small,
} from './brand'

interface Props {
  customerName?: string
  orderNumber?: string
  depositAmount?: string
  refundedAmount?: string
  deductedAmount?: string
  deductionReason?: string
  releasedOn?: string
  orderStatusUrl?: string
  receiptUrl?: string
}

const Email = ({
  customerName,
  orderNumber,
  depositAmount,
  refundedAmount,
  deductedAmount,
  deductionReason,
  releasedOn,
  orderStatusUrl,
  receiptUrl,
}: Props) => {
  const adjusted = Boolean(deductedAmount)
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>
        {adjusted
          ? 'Your Fleurmore damage deposit has been settled.'
          : 'Your Fleurmore damage deposit has been released.'}
      </Preview>
      <Body style={main}>
        <Header eyebrow={adjusted ? 'Deposit settled' : 'Deposit released'} />
        <Container style={container}>
          <Text style={heading}>
            {adjusted
              ? 'Your deposit has been settled.'
              : customerName
                ? `${customerName}, your deposit is on its way back.`
                : 'Your deposit is on its way back.'}
          </Text>
          <Text style={paragraph}>
            Your crate for order {orderNumber ? <strong>{orderNumber}</strong> : null} is back in the
            studio and checked in. Thank you for taking such good care of the pieces.
          </Text>

          <Section style={card}>
            <Text style={label}>Deposit</Text>
            {depositAmount ? <Row name="Deposit held" value={depositAmount} /> : null}
            {deductedAmount ? <Row name="Applied to damage" value={deductedAmount} /> : null}
            {refundedAmount ? <Row name="Refunded to you" value={refundedAmount} strong /> : null}
            {releasedOn ? (
              <Text style={{ ...small, margin: '10px 0 0' }}>Released on {releasedOn}.</Text>
            ) : null}
            <Text style={{ ...small, margin: '4px 0 0' }}>
              Refunds return to your original payment method; banks typically post them within 1-3
              business days.
            </Text>
          </Section>

          {adjusted ? (
            <Text style={small}>
              {deductionReason ??
                'A portion of the deposit covered a missing or damaged piece. Normal wedding wear is never charged.'}
            </Text>
          ) : (
            <Text style={small}>
              Nothing was deducted &mdash; normal wedding wear is expected and never charged.
            </Text>
          )}

          <Section style={{ padding: '14px 0 6px' }}>
            <a href={orderStatusUrl ?? `${brand.site}/order-status`} style={button}>
              View deposit status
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
}

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    data['deductedAmount']
      ? `Your Fleurmore deposit has been settled${data['orderNumber'] ? ` (${data['orderNumber']})` : ''}`
      : `Your Fleurmore deposit has been released${data['orderNumber'] ? ` (${data['orderNumber']})` : ''}`,
  displayName: 'Deposit released',
  previewData: {
    customerName: 'Ava',
    orderNumber: '#1042',
    depositAmount: '$67.00',
    refundedAmount: '$67.00',
    releasedOn: 'Friday, October 17, 2026',
  },
} satisfies TemplateEntry
