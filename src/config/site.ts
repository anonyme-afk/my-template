/**
 * Single place to rebrand the template.
 * Change these values and the whole app follows (header, footer, auth, metadata).
 */

export const site = {
  name: 'Vela',
  wordmark: 'Vela',
  tagline: 'The model platform for teams building with frontier AI.',
  description:
    'Vela is the model platform for teams building with frontier AI: one API, production-grade infrastructure, transparent pricing.',
  company: 'Vela Systems, Inc.',
  legalYear: '© 2026',
  apiBase: 'https://api.vela.ai/v1',
  docsUrl: '/docs',
  supportEmail: 'support@vela.ai',
} as const

export const marketingNav = [
  { to: '/models', label: 'Models' },
  { to: '/playground', label: 'Playground' },
  { to: '/docs', label: 'Docs' },
  { to: '/pricing', label: 'Pricing' },
] as const

export const footerNav = [
  {
    title: 'Product',
    links: [
      { to: '/models', label: 'Models' },
      { to: '/playground', label: 'Playground' },
      { to: '/pricing', label: 'Pricing' },
      { to: '/dashboard', label: 'Dashboard' },
    ],
  },
  {
    title: 'Developers',
    links: [
      { to: '/docs', label: 'Documentation' },
      { to: '/docs#quickstart', label: 'Quickstart' },
      { to: '/docs#api', label: 'API reference' },
      { to: '/dashboard/keys', label: 'API keys' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/#about', label: 'About' },
      { to: '/#customers', label: 'Customers' },
      { to: '/#security', label: 'Security' },
      { to: '/login', label: 'Sign in' },
    ],
  },
] as const
