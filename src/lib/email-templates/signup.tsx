import * as React from 'react'
import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components'
import { brand, button, container, Footer, Header, heading, main, paragraph, small } from './brand'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({ recipient, confirmationUrl }: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your email to finish setting up your Fleurmore account.</Preview>
    <Body style={main}>
      <Header eyebrow="Confirm your email" />
      <Container style={container}>
        <Text style={heading}>Welcome to Fleurmore.</Text>
        <Text style={paragraph}>
          Confirm your email address{recipient ? ` (${recipient})` : ''} and your account is ready
          &mdash; save florals you love, build collections for your day, and follow your order from
          our studio to your door.
        </Text>
        <Section style={{ padding: '10px 0 6px' }}>
          <a href={confirmationUrl} style={button}>
            Confirm my email
          </a>
        </Section>
        <Text style={small}>
          If you didn&rsquo;t create a Fleurmore account, you can safely ignore this email.
        </Text>
        <Text style={small}>
          <a href={brand.site} style={{ color: brand.green }}>
            Browse the collection
          </a>
        </Text>
      </Container>
      <Footer />
    </Body>
  </Html>
)

export default SignupEmail
