import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from 'npm:@react-email/components@0.0.22'
import * as React from 'npm:react@18.3.1'

interface WelcomeEmailProps {
  name: string
  email: string
  role: string
  confirmUrl: string
}

export const WelcomeEmail = ({
  name,
  email,
  role,
  confirmUrl,
}: WelcomeEmailProps) => (
  <Html>
    <Head />
    <Preview>Welcome to Alpha Robotics Club - Confirm your account</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoSection}>
          <Heading style={h1}>🤖 ARC</Heading>
          <Text style={logoText}>Alpha Robotics Club</Text>
          <Text style={university}>Adama Science and Technology University</Text>
        </Section>

        <Section style={section}>
          <Heading style={h2}>Welcome to ARC, {name}!</Heading>
          
          <Text style={text}>
            Congratulations! You've successfully registered for the Alpha Robotics Club 
            as a <strong>{role === 'admin' ? 'Administrator' : 'Member'}</strong>.
          </Text>

          <Text style={text}>
            To complete your registration and activate your account, please confirm 
            your email address by clicking the button below:
          </Text>

          <Section style={buttonSection}>
            <Link
              href={confirmUrl}
              style={button}
            >
              Confirm Email Address
            </Link>
          </Section>

          <Text style={text}>
            Or copy and paste this link in your browser:
          </Text>
          <Text style={link}>{confirmUrl}</Text>

          <Hr style={hr} />

          <Section style={infoSection}>
            <Text style={subtitle}>What's Next?</Text>
            
            {role === 'admin' ? (
              <Text style={text}>
                As an Administrator, you'll have access to:
                <br />• Manage club members and their roles
                <br />• Oversee projects and team assignments  
                <br />• Send announcements and communications
                <br />• Access analytics and reports
                <br />• Configure system settings
              </Text>
            ) : (
              <Text style={text}>
                As a Member, you'll be able to:
                <br />• Complete your detailed profile
                <br />• Join exciting robotics projects
                <br />• Participate in competitions
                <br />• Connect with fellow robotics enthusiasts
                <br />• Access learning resources and workshops
              </Text>
            )}
          </Section>

          <Section style={contactSection}>
            <Text style={subtitle}>Need Help?</Text>
            <Text style={text}>
              If you have any questions or need assistance, feel free to reach out to us:
            </Text>
            <Text style={text}>
              📧 Email: <Link href="mailto:teamalpha492@gmail.com" style={link}>teamalpha492@gmail.com</Link>
              <br />
              🏫 Location: ASTU Campus, Adama
            </Text>
          </Section>
        </Section>

        <Section style={footer}>
          <Text style={footerText}>
            This email was sent to {email}. If you didn't create an ARC account, 
            you can safely ignore this email.
          </Text>
          <Text style={footerText}>
            © 2024 Alpha Robotics Club - Adama Science and Technology University
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default WelcomeEmail

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Ubuntu, sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  border: '1px solid #f0f0f0',
  borderRadius: '8px',
  margin: '40px auto',
  padding: '20px',
  width: '465px',
}

const logoSection = {
  textAlign: 'center' as const,
  marginBottom: '32px',
  paddingTop: '20px',
}

const section = {
  padding: '0 20px',
}

const h1 = {
  color: '#1a1a1a',
  fontSize: '36px',
  fontWeight: 'bold',
  margin: '0',
  marginBottom: '8px',
}

const logoText = {
  color: '#666',
  fontSize: '18px',
  fontWeight: '600',
  margin: '0',
  marginBottom: '4px',
}

const university = {
  color: '#888',
  fontSize: '14px',
  margin: '0',
  marginBottom: '24px',
}

const h2 = {
  color: '#1a1a1a',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '0 0 16px 0',
}

const text = {
  color: '#374151',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '16px 0',
}

const subtitle = {
  color: '#1a1a1a',
  fontSize: '18px',
  fontWeight: '600',
  margin: '24px 0 12px 0',
}

const buttonSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
}

const button = {
  backgroundColor: '#3b82f6',
  borderRadius: '6px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 24px',
}

const link = {
  color: '#3b82f6',
  fontSize: '14px',
  textDecoration: 'underline',
}

const hr = {
  borderColor: '#e6e6e6',
  margin: '32px 0',
}

const infoSection = {
  backgroundColor: '#f8fafc',
  borderRadius: '6px',
  padding: '20px',
  margin: '24px 0',
}

const contactSection = {
  margin: '32px 0',
}

const footer = {
  borderTop: '1px solid #e6e6e6',
  paddingTop: '20px',
  textAlign: 'center' as const,
}

const footerText = {
  color: '#888',
  fontSize: '12px',
  lineHeight: '1.4',
  margin: '8px 0',
}