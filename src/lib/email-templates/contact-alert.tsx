import * as React from 'react'
import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { card, container, Footer, Header, heading, label, main, paragraph, Row } from './brand'

interface Props {
  name?: string
  email?: string
  topic?: string
  eventDate?: string
  message?: string
  submittedAt?: string
}

const Email = ({ name, email, topic, eventDate, message, submittedAt }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`New contact note from ${name ?? 'a visitor'}`}</Preview>
    <Body style={main}>
      <Header eyebrow="New contact note" />
      <Container style={container}>
        <Text style={heading}>{name ? `${name} sent a note` : 'New note from the site'}</Text>
        <Section style={card}>
          <Text style={label}>Details</Text>
          {email ? <Row name="Email" value={email} /> : null}
          {topic ? <Row name="Topic" value={topic} /> : null}
          {eventDate ? <Row name="Wedding date" value={eventDate} /> : null}
          {submittedAt ? <Row name="Submitted" value={submittedAt} /> : null}
        </Section>
        {message ? <Text style={paragraph}>{message}</Text> : null}
      </Container>
      <Footer />
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    data['name'] ? `New contact note — ${data['name']}` : 'New contact note from fleurmore.com',
  displayName: 'Contact form — studio alert',
  to: 'support@fleurmore.com',
  previewData: {
    name: 'Ava Reyes',
    email: 'ava@example.com',
    topic: 'Custom palette',
    eventDate: 'Saturday, October 10, 2026',
    message: 'We love ivory with soft blush accents.',
  },
} satisfies TemplateEntry
