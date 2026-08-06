import * as React from 'react'
import { Container, Hr, Img, Link, Section, Text } from '@react-email/components'

/** Fleurmore email brand tokens — kept in sync with the site's palette. */
export const brand = {
  green: '#1b4227',
  greenSoft: '#3d6b48',
  ivory: '#faf7ef',
  sage: '#dde7d9',
  ink: '#2a3327',
  muted: '#6b7a68',
  border: '#e4e0d5',
  logo: 'https://fleurmore.com/favicon.png',
  site: 'https://fleurmore.com',
  support: 'support@fleurmore.com',
}

export const main = {
  backgroundColor: '#ffffff',
  fontFamily: "Georgia, 'Times New Roman', serif",
  margin: '0',
  padding: '0',
}

export const container = {
  maxWidth: '580px',
  margin: '0 auto',
  padding: '0 24px 40px',
}

export const heading = {
  color: brand.green,
  fontSize: '26px',
  lineHeight: '1.25',
  fontWeight: 'normal' as const,
  margin: '0 0 12px',
}

export const paragraph = {
  color: brand.ink,
  fontSize: '15px',
  lineHeight: '1.65',
  margin: '0 0 14px',
}

export const small = {
  color: brand.muted,
  fontSize: '13px',
  lineHeight: '1.6',
  margin: '0 0 8px',
}

export const label = {
  color: brand.muted,
  fontSize: '11px',
  letterSpacing: '1.4px',
  textTransform: 'uppercase' as const,
  margin: '0 0 6px',
  fontFamily: 'Helvetica, Arial, sans-serif',
}

export const button = {
  display: 'inline-block',
  backgroundColor: brand.green,
  color: '#ffffff',
  fontSize: '14px',
  fontFamily: 'Helvetica, Arial, sans-serif',
  letterSpacing: '0.6px',
  textDecoration: 'none',
  padding: '13px 28px',
  borderRadius: '999px',
}

export const card = {
  backgroundColor: brand.ivory,
  border: `1px solid ${brand.border}`,
  borderRadius: '14px',
  padding: '20px 22px',
  margin: '0 0 22px',
}

export const rule = { borderColor: brand.border, margin: '28px 0' }

export function Header({ eyebrow }: { eyebrow?: string }) {
  return (
    <Section style={{ padding: '34px 0 26px', textAlign: 'center' as const }}>
      <Img
        src={brand.logo}
        width="44"
        height="44"
        alt="Fleurmore"
        style={{ margin: '0 auto 12px', display: 'block' }}
      />
      <Text
        style={{
          color: brand.green,
          fontSize: '22px',
          letterSpacing: '4px',
          textTransform: 'uppercase' as const,
          margin: '0',
        }}
      >
        Fleurmore
      </Text>
      {eyebrow ? (
        <Text
          style={{
            ...label,
            margin: '10px 0 0',
            color: brand.greenSoft,
          }}
        >
          {eyebrow}
        </Text>
      ) : null}
    </Section>
  )
}

export function Footer() {
  return (
    <Container style={{ maxWidth: '580px', margin: '0 auto', padding: '0 24px 32px' }}>
      <Hr style={rule} />
      <Text style={small}>
        Questions about your florals? Reply to this email or write to{' '}
        <Link href={`mailto:${brand.support}`} style={{ color: brand.green }}>
          {brand.support}
        </Link>
        .
      </Text>
      <Text style={small}>
        <Link href={brand.site} style={{ color: brand.green }}>
          fleurmore.com
        </Link>{' '}
        &middot; Silk florals, styled for your day.
      </Text>
    </Container>
  )
}

export type EmailLineItem = {
  title?: string
  quantity?: number
  price?: string
  mode?: 'rent' | 'buy'
}

export function LineItems({ items }: { items?: EmailLineItem[] }) {
  if (!items || items.length === 0) return null
  return (
    <Section style={card}>
      <Text style={label}>Your pieces</Text>
      {items.map((item, i) => (
        <Text
          key={`${item.title ?? 'item'}-${i}`}
          style={{
            ...paragraph,
            margin: i === items.length - 1 ? '0' : '0 0 8px',
          }}
        >
          {item.quantity && item.quantity > 1 ? `${item.quantity} x ` : ''}
          {item.title ?? 'Fleurmore piece'}
          {item.mode ? (
            <span style={{ color: brand.muted, fontSize: '13px' }}>
              {' '}
              &mdash; {item.mode === 'rent' ? 'rental' : 'purchase'}
            </span>
          ) : null}
          {item.price ? (
            <span style={{ color: brand.muted, fontSize: '13px' }}> &middot; {item.price}</span>
          ) : null}
        </Text>
      ))}
    </Section>
  )
}

export function Row({ name, value, strong }: { name: string; value: string; strong?: boolean }) {
  return (
    <Text
      style={{
        ...paragraph,
        margin: '0 0 6px',
        fontWeight: strong ? ('bold' as const) : ('normal' as const),
      }}
    >
      <span style={{ color: strong ? brand.ink : brand.muted }}>{name}: </span>
      {value}
    </Text>
  )
}
