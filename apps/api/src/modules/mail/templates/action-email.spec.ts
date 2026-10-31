import { describe, expect, it } from 'vitest';

import { locales } from '@repo/contracts';

import { renderActionEmail } from './action-email';

const copy = {
  subject: 'Subject',
  greeting: 'Hi,',
  intro: 'Intro',
  action: 'Do it',
  href: 'https://app.test/reset-password?token=abc',
  footer: 'Footer',
};

describe('renderActionEmail', () => {
  it.each(locales)(
    'renders the %s layout with a working button and a text part',
    async (locale) => {
      const email = await renderActionEmail({ locale, ...copy });

      expect(email.subject).toBe('Subject');
      expect(email.html).toContain(`lang="${locale}"`);
      expect(email.html).toContain('href="https://app.test/reset-password?token=abc"');
      expect(email.text).toContain('Intro');
      expect(email.text).toContain('https://app.test/reset-password?token=abc');
    },
  );

  it('escapes copy in the HTML part', async () => {
    const email = await renderActionEmail({ ...copy, locale: 'en', intro: '<b>&</b>' });

    expect(email.html).not.toContain('<b>&</b>');
    expect(email.html).toContain('&lt;b&gt;');
  });
});
