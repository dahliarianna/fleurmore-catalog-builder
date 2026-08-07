import * as React from 'react'
import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components'
import { button, container, Footer, Header, heading, main, paragraph, small } from './brand'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({ confirmationUrl }: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Fleurmore sign-in link.</Preview>
    <Body style={main}>
      <Header eyebrow="Sign in" />
      <Container style={container}>
        <Text style={heading}>Your sign-in link.</Text>
        <Text style={paragraph}>
          Tap below to sign in to Fleurmore &mdash; no password needed. The link works once and
          expires shortly.
        </Text>
        <Section style={{ padding: '10px 0 6px' }}>
          <a href={confirmationUrl} style={button}>
            Sign in to Fleurmore
          </a>
        </Section>
        <Text style={small}>
          If you didn&rsquo;t request this link, you can safely ignore this email.
        </Text>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export default MagicLinkEmail
