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
  firstName?: string
  topic?: string
  eventDate?: string
  message?: string
}

const Email = ({ firstName, topic, eventDate, message }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>We received your note — a Fleurmore stylist replies within one business day.</Preview>
    <Body style={main}>
      <Header eyebrow="Note received" />
      <Container style={container}>
        <Text style={heading}>
          {firstName ? `Thank you, ${firstName}.` : 'Thank you for reaching out.'}
        </Text>
        <Text style={paragraph}>
          Your note landed in our studio inbox. A Fleurmore stylist reads every message personally
          and replies within one business day &mdash; often sooner.
        </Text>

        <Section style={card}>
          <Text style={label}>What you sent us</Text>
          {topic ? <Row name="Topic" value={topic} /> : null}
          {eventDate ? <Row name="Wedding date" value={eventDate} /> : null}
          {message ? (
            <Text style={{ ...paragraph, margin: '10px 0 0' }}>{message}</Text>
          ) : null}
        </Section>

        <Section style={{ padding: '8px 0 6px' }}>
          <a href={`${brand.site}/how-it-works`} style={button}>
            How Fleurmore works
          </a>
        </Section>
        <Text style={small}>
          While you wait, browse the collections or save the pieces you love &mdash; we can build a
          palette around them.
        </Text>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'We received your note — Fleurmore',
  displayName: 'Contact form received',
  previewData: {
    firstName: 'Ava',
    topic: 'Custom palette',
    eventDate: 'Saturday, October 10, 2026',
    message: 'We are getting married in Nashville and love ivory with soft blush accents.',
  },
} satisfies TemplateEntry
