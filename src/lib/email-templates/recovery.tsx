import * as React from 'react'
import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components'
import { button, container, Footer, Header, heading, main, paragraph, small } from './brand'

interface RecoveryEmailProps {
  siteName: string
  confirmationUrl: string
}

export const RecoveryEmail = ({ confirmationUrl }: RecoveryEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Set a new password for your Fleurmore account.</Preview>
    <Body style={main}>
      <Header eyebrow="Password reset" />
      <Container style={container}>
        <Text style={heading}>Reset your password.</Text>
        <Text style={paragraph}>
          Use the link below to choose a new password for your Fleurmore account. For your security
          it can only be used once, and it expires shortly.
        </Text>
        <Section style={{ padding: '10px 0 6px' }}>
          <a href={confirmationUrl} style={button}>
            Set a new password
          </a>
        </Section>
        <Text style={small}>
          If you didn&rsquo;t ask to reset your password, no action is needed &mdash; your current
          password still works.
        </Text>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export default RecoveryEmail
