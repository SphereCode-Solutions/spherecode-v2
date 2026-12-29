/* Page metadata: each page's slug, <title>, description and h1.
   Read at runtime by the pages and at build time by vite.config.js and
   scripts/gen-pages.mjs, which writes each page's <head>, structured data
   and sitemap entry. Titles ~60 characters, descriptions ~155. */

export const PAGES = {
  home: {
    slug: '',
    title: 'SphereCode Solutions — Customer support, handled',
    desc: 'Outsourced customer support for ecommerce brands and property management companies. A trained team inside your own tools. Start with a paid pilot week.',
    h1: 'Outsourced customer support for ecommerce and property management',
  },
  ecommerce: {
    slug: 'ecommerce',
    title: 'Ecommerce Customer Support | SphereCode Solutions',
    desc: 'Outsourced customer support for ecommerce brands. Email, live chat, Instagram, WhatsApp and phone in one queue, answered inside the helpdesk you already use, in your name.',
    h1: 'Your store never closes. Neither should the inbox.',
  },
  property: {
    slug: 'property-management',
    title: 'Customer Support for Property Management Companies | SphereCode',
    desc: 'Outsourced customer support for property managers: resident, maintenance and leasing support by phone, email, text and chat, 24/7, inside your software.',
    h1: 'Every resident and prospect answered. Evenings, weekends, and the 2pm rush.',
  },
  work: {
    slug: 'work',
    title: 'Work We Already Run | SphereCode Solutions',
    desc: 'Three customer support accounts we run today, named with their permission: a Shopify store, a home improvement manufacturer and a property management firm.',
    h1: 'Three accounts, running right now',
  },
  pilot: {
    slug: 'pilot',
    title: 'The Pilot Week | SphereCode Solutions',
    desc: 'A reduced-rate paid pilot week on one real queue. What we need from you, what happens day by day, and what you get at the end.',
    h1: 'How the pilot week works',
  },
  about: {
    slug: 'about',
    title: 'About SphereCode Solutions',
    desc: 'Who we are, where we work from, and how we hire, train and quality-check the agents who answer on your behalf.',
    h1: 'About SphereCode Solutions',
  },
  contact: {
    slug: 'contact',
    title: 'Contact SphereCode Solutions',
    desc: 'Book a call, email us, or write to one of our two offices. We reply within one working day.',
    h1: 'Contact SphereCode Solutions',
  },
  software: {
    slug: 'software',
    title: 'Software Development | SphereCode Solutions',
    desc: 'Operations software, clinic systems, dashboards, Shopify storefronts and AI inside your own channels — built for the companies whose customers we answer for, and for companies who just need the software.',
    h1: 'We build the software our clients run on',
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy | SphereCode Solutions',
    desc: 'How SphereCode Solutions collects, uses and protects personal data, including data handled on behalf of our clients.',
    h1: 'Privacy policy',
  },
  terms: {
    slug: 'terms',
    title: 'Terms of Service | SphereCode Solutions',
    desc: 'The terms that apply to the SphereCode Solutions website and to support services delivered under a signed agreement.',
    h1: 'Terms of service',
  },
}

/* Routed pages in nav order. Home is handled separately. */
export const ROUTED = ['ecommerce', 'property', 'software', 'work', 'pilot', 'about', 'contact', 'privacy', 'terms']

/* Service pages that no longer exist. 301 to the homepage. */
/* /web is no longer here: it used to 301 to the homepage because we had
   stopped selling development. We sell it again, so it goes to /software/,
   which is what somebody following that old link was looking for. */
export const GONE = [
  '/virtual-assistants', '/ai-content', '/bpo',
  '/careers', '/blog', '/ecommerce-customer-care',
]
