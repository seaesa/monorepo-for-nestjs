import { Body, Button, Container, Head, Html, Preview, Text } from '@react-email/components';
import { render, toPlainText } from '@react-email/render';

import type { Locale } from '@repo/contracts';

/** Copy of an email whose point is one button: confirm an address, reset a password, … */
export interface ActionEmailProps {
  locale: Locale;
  subject: string;
  greeting: string;
  intro: string;
  action: string;
  href: string;
  footer: string;
}

const page = { margin: 0, padding: '24px', backgroundColor: '#f4f4f5', color: '#18181b' };
const card = {
  maxWidth: '480px',
  padding: '32px',
  backgroundColor: '#ffffff',
  borderRadius: '8px',
};
const text = { fontSize: '15px', lineHeight: '24px', margin: '0 0 16px' };
const button = {
  display: 'inline-block',
  padding: '12px 20px',
  backgroundColor: '#18181b',
  color: '#ffffff',
  borderRadius: '6px',
  fontWeight: 600,
};
const muted = { fontSize: '13px', lineHeight: '20px', color: '#71717a', margin: '24px 0 0' };

function ActionEmail({ locale, subject, greeting, intro, action, href, footer }: ActionEmailProps) {
  return (
    <Html lang={locale}>
      <Head>
        <title>{subject}</title>
      </Head>
      <Preview>{intro}</Preview>
      <Body style={page}>
        <Container style={card}>
          <Text style={text}>{greeting}</Text>
          <Text style={text}>{intro}</Text>
          <Button href={href} style={button}>
            {action}
          </Button>
          <Text style={muted}>{footer}</Text>
        </Container>
      </Body>
    </Html>
  );
}

export async function renderActionEmail(
  props: ActionEmailProps,
): Promise<{ subject: string; html: string; text: string }> {
  const html = await render(<ActionEmail {...props} />);
  return { subject: props.subject, html, text: toPlainText(html) };
}
