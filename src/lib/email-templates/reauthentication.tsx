import * as React from 'react'
import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components'
import { brand, card, container, Footer, Header, heading, main, paragraph, small } from './brand'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Fleurmore verification code.</Preview>
    <Body style={main}>
      <Header eyebrow="Verification code" />
      <Container style={container}>
        <Text style={heading}>Your verification code.</Text>
        <Text style={paragraph}>
          Enter this code in Fleurmore to confirm it&rsquo;s you. It expires in a few minutes.
        </Text>
        <Section style={{ ...card, textAlign: 'center' as const }}>
          <Text
            style={{
              margin: '0',
              color: brand.green,
              fontSize: '30px',
              letterSpacing: '8px',
              fontFamily: 'Helvetica, Arial, sans-serif',
            }}
          >
            {token}
          </Text>
        </Section>
        <Text style={small}>
          If you didn&rsquo;t request this code, you can safely ignore this email.
        </Text>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export default ReauthenticationEmail
