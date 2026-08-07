import * as React from 'react'
import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components'
import { button, container, Footer, Header, heading, main, paragraph, small } from './brand'

interface InviteEmailProps {
  siteName: string
  siteUrl: string
  confirmationUrl: string
}

export const InviteEmail = ({ confirmationUrl }: InviteEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You&rsquo;ve been invited to Fleurmore.</Preview>
    <Body style={main}>
      <Header eyebrow="You're invited" />
      <Container style={container}>
        <Text style={heading}>You&rsquo;ve been invited to Fleurmore.</Text>
        <Text style={paragraph}>
          Accept your invitation to create an account &mdash; then you can save florals, build
          collections for your event, and follow every order from our studio to your door.
        </Text>
        <Section style={{ padding: '10px 0 6px' }}>
          <a href={confirmationUrl} style={button}>
            Accept invitation
          </a>
        </Section>
        <Text style={small}>
          If this invitation wasn&rsquo;t meant for you, you can safely ignore this email.
        </Text>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export default InviteEmail
