import * as React from 'react'
import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components'
import { button, container, Footer, Header, heading, main, paragraph, small } from './brand'

interface EmailChangeEmailProps {
  siteName: string
  oldEmail: string
  email: string
  newEmail: string
  confirmationUrl: string
}

export const EmailChangeEmail = ({
  oldEmail,
  newEmail,
  confirmationUrl,
}: EmailChangeEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm the new email on your Fleurmore account.</Preview>
    <Body style={main}>
      <Header eyebrow="Email change" />
      <Container style={container}>
        <Text style={heading}>Confirm your new email.</Text>
        <Text style={paragraph}>
          {oldEmail && newEmail
            ? `You asked to change the email on your Fleurmore account from ${oldEmail} to ${newEmail}.`
            : 'You asked to change the email on your Fleurmore account.'}{' '}
          Confirm below and we&rsquo;ll send order updates to the new address.
        </Text>
        <Section style={{ padding: '10px 0 6px' }}>
          <a href={confirmationUrl} style={button}>
            Confirm new email
          </a>
        </Section>
        <Text style={small}>
          If you didn&rsquo;t request this change, ignore this email and your address stays as it is.
        </Text>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export default EmailChangeEmail
