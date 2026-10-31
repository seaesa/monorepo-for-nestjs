export const email = {
  welcome: {
    title: 'Welcome, {{name}}!',
    body: 'Your account is ready.',
    action: 'Open the app',
    footer: 'You get this email because you signed up. If this was not you, you can ignore it.',
  },
  greeting: 'Hi,',
  verifyEmail: {
    subject: 'Confirm your email address',
    intro: 'Confirm your email address to finish setting up your account.',
    action: 'Confirm email address',
    footer: 'If you did not create an account, you can ignore this email.',
  },
  passwordReset: {
    subject: 'Reset your password',
    intro: 'Someone asked to reset the password of your account.',
    action: 'Choose a new password',
    footer: 'The link works once. If this was not you, you can ignore this email.',
  },
} as const;
