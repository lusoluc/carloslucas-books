const EDITIONS = {
  paperback: 'B0HV5WLMLL',
  hardcover: 'B0HVFS7JDH',
  kindle: 'B0HTVJ825M',
};

const EDITION_ALIASES = {
  book: 'paperback',
  amazon: 'paperback',
  print: 'paperback',
  ebook: 'kindle',
  ku: 'kindle',
};

// KDP-supported local storefronts by edition (verified against KDP distribution matrices):
// - Kindle eBook: .com, .co.uk, .de, .fr, .es, .it, .nl, .ca, .com.au, .co.jp, .com.br, .com.mx, .in
// - Paperback:    .com, .co.uk, .de, .fr, .es, .it, .nl, .pl, .se, .ie, .com.be, .ca, .com.au, .co.jp
// - Hardcover:    .com, .co.uk, .de, .fr, .es, .it, .nl, .pl, .se, .ie, .com.be, .ca, .com.au (NOT .co.jp)
// Note: amazon.com.br, amazon.in, amazon.com.mx, and amazon.sg do NOT support KDP print-on-demand;
// amazon.pl, amazon.se, amazon.sg, amazon.ie, and amazon.com.be do NOT have local KDP Kindle stores.

const KINDLE_STORES = {
  US: 'www.amazon.com',
  DE: 'www.amazon.de',
  AT: 'www.amazon.de',
  CH: 'www.amazon.de',
  LI: 'www.amazon.de',
  LU: 'www.amazon.de',
  GB: 'www.amazon.co.uk',
  IE: 'www.amazon.co.uk',
  ES: 'www.amazon.es',
  AD: 'www.amazon.es',
  FR: 'www.amazon.fr',
  MC: 'www.amazon.fr',
  BE: 'www.amazon.fr',
  IT: 'www.amazon.it',
  SM: 'www.amazon.it',
  NL: 'www.amazon.nl',
  CA: 'www.amazon.ca',
  AU: 'www.amazon.com.au',
  NZ: 'www.amazon.com.au',
  BR: 'www.amazon.com.br',
  IN: 'www.amazon.in',
  MX: 'www.amazon.com.mx',
  JP: 'www.amazon.co.jp',
};

const PRINT_STORES = {
  US: 'www.amazon.com',
  DE: 'www.amazon.de',
  AT: 'www.amazon.de',
  CH: 'www.amazon.de',
  LI: 'www.amazon.de',
  LU: 'www.amazon.de',
  GB: 'www.amazon.co.uk',
  IE: 'www.amazon.ie',
  ES: 'www.amazon.es',
  AD: 'www.amazon.es',
  PT: 'www.amazon.es',
  FR: 'www.amazon.fr',
  MC: 'www.amazon.fr',
  BE: 'www.amazon.com.be',
  IT: 'www.amazon.it',
  SM: 'www.amazon.it',
  NL: 'www.amazon.nl',
  PL: 'www.amazon.pl',
  SE: 'www.amazon.se',
  CA: 'www.amazon.ca',
  AU: 'www.amazon.com.au',
  NZ: 'www.amazon.com.au',
  JP: 'www.amazon.co.jp',
};

// European markets without a local KDP print store -> ship cleanly inside EU/EEA via amazon.de
const EU_DE_PRINT_COUNTRIES = new Set([
  'LT',
  'LV',
  'EE',
  'DK',
  'NO',
  'FI',
  'CZ',
  'SK',
  'HU',
  'SI',
  'HR',
  'GR',
  'RO',
  'BG',
  'CY',
  'MT',
  'IS',
]);

const HOME_PATHS = {
  de: '/de/',
  es: '/es/',
  pt: '/pt/',
  lt: '/lt/',
};

function cleanLangCode(lang) {
  return String(lang || '').toLowerCase().split('-')[0];
}

export function resolveAmazonDomain(country, lang, edition) {
  const cc = String(country || '').toUpperCase();
  const isKnownCountry = Boolean(cc && cc !== 'XX' && cc !== 'T1');

  if (edition === 'kindle') {
    if (isKnownCountry && KINDLE_STORES[cc]) {
      return KINDLE_STORES[cc];
    }
    if (!isKnownCountry) {
      const lc = cleanLangCode(lang);
      if (lc === 'de') return 'www.amazon.de';
      if (lc === 'es') return 'www.amazon.es';
      return 'www.amazon.com';
    }
    return 'www.amazon.com';
  }

  // Paperback or Hardcover
  if (isKnownCountry) {
    if (edition === 'hardcover' && cc === 'JP') {
      return 'www.amazon.com';
    }
    if (PRINT_STORES[cc]) {
      return PRINT_STORES[cc];
    }
    if (EU_DE_PRINT_COUNTRIES.has(cc)) {
      return 'www.amazon.de';
    }
    return 'www.amazon.com';
  }

  // Country unavailable -> safe KDP-supported fallback by requested language
  const lc = cleanLangCode(lang);
  if (lc === 'de' || lc === 'lt') return 'www.amazon.de';
  if (lc === 'es' || lc === 'pt') return 'www.amazon.es';
  return 'www.amazon.com';
}

export async function onRequest(context) {
  const { request, params } = context;
  const rawEdition = String(params?.edition || '').toLowerCase();
  const edition = EDITION_ALIASES[rawEdition] || rawEdition;
  const asin = EDITIONS[edition];

  const url = new URL(request.url);
  const lang = url.searchParams.get('lang') || '';

  if (!asin) {
    const homePath = HOME_PATHS[cleanLangCode(lang)] || '/';
    return new Response(null, {
      status: 302,
      headers: {
        Location: `https://carloslucas.de${homePath}`,
        'Cache-Control': 'no-store, private',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const country = String(request.cf?.country || '').toUpperCase();
  const domain = resolveAmazonDomain(country, lang, edition);

  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://${domain}/dp/${asin}`,
      'Cache-Control': 'no-store, private',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer-when-downgrade',
    },
  });
}
