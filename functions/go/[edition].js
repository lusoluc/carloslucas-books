const EDITIONS = {
  paperback: 'B0HV5WLMLL',
  hardcover: 'B0HVFS7JDH',
  kindle: 'B0HTVJ825M',
};

const NATIVE_STORES = {
  US: 'www.amazon.com',
  DE: 'www.amazon.de',
  AT: 'www.amazon.de',
  CH: 'www.amazon.de',
  LI: 'www.amazon.de',
  LU: 'www.amazon.de',
  GB: 'www.amazon.co.uk',
  IE: 'www.amazon.co.uk',
  ES: 'www.amazon.es',
  FR: 'www.amazon.fr',
  BE: 'www.amazon.fr',
  IT: 'www.amazon.it',
  NL: 'www.amazon.nl',
  PL: 'www.amazon.pl',
  SE: 'www.amazon.se',
  CA: 'www.amazon.ca',
  AU: 'www.amazon.com.au',
  NZ: 'www.amazon.com.au',
  BR: 'www.amazon.com.br',
  IN: 'www.amazon.in',
  MX: 'www.amazon.com.mx',
  JP: 'www.amazon.co.jp',
  SG: 'www.amazon.sg',
};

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
]);

function resolveAmazonDomain(country, lang, edition) {
  if (country && NATIVE_STORES[country]) {
    return NATIVE_STORES[country];
  }

  if (country === 'PT') {
    return edition === 'kindle' ? 'www.amazon.com' : 'www.amazon.es';
  }

  if (country && EU_DE_PRINT_COUNTRIES.has(country)) {
    return edition === 'kindle' ? 'www.amazon.com' : 'www.amazon.de';
  }

  if (!country || country === 'XX' || country === 'T1') {
    const cleanLang = (lang || '').toLowerCase().split('-')[0];
    if (cleanLang === 'de') return 'www.amazon.de';
    if (cleanLang === 'es') return 'www.amazon.es';
    if (cleanLang === 'pt') return 'www.amazon.com.br';
    if (cleanLang === 'lt') {
      return edition === 'kindle' ? 'www.amazon.com' : 'www.amazon.de';
    }
  }

  return 'www.amazon.com';
}

export async function onRequest(context) {
  const { request, params } = context;
  const edition = String(params?.edition || '').toLowerCase();
  const asin = EDITIONS[edition];

  if (!asin) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: 'https://carloslucas.de/',
        'Cache-Control': 'no-store, private',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const url = new URL(request.url);
  const country = String(request.cf?.country || '').toUpperCase();
  const lang = url.searchParams.get('lang') || '';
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
