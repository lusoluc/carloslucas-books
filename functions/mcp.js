/* ==========================================================================
   Stateless Streamable HTTP MCP Endpoint for carloslucas.de (/mcp)
   Supports MCP revisions 2025-03-26, 2025-11-25, and 2026-07-28.
   Zero cookies, zero session storage, 64 KB payload limit, no logging.
   ========================================================================== */

import { CONFERENCES_2027, CONFERENCE_HUB_URLS } from './_mcp/data/conferences-2027.js';
import { GLOSSARY_TERMS, GLOSSARY_HUB_URLS, DEPARTMENTS } from './_mcp/data/glossary.js';
import { RETRO_CARDS, RETRO_TOOL_URLS } from './_mcp/data/retro-cards.js';
import { EXAM_TRAPS_POOL, EXAM_TOOL_URLS } from './_mcp/data/exam-traps.js';
import { CERT_PROVIDERS, CERT_HUB_URLS, CERT_COUNTRY_SLUGS, CERT_REVIEWS_DATE } from './_mcp/data/cert-providers.js';
import { generateStaticQrSvg } from './_mcp/qr.js';
import { inspectYamlOpenApi, validateXmlXsd } from './_mcp/validators.js';
import {
  normalizeLang,
  localizeToolUrl,
  PRIVACY_NOTE_BY_LANG,
  TOOLS_CATALOG,
  BOOK_OVERVIEW,
  findLocalBrowserTool,
} from './_mcp/catalog.js';

const MAX_BODY_BYTES = 64 * 1024;
const SUPPORTED_VERSIONS = ['2026-07-28', '2025-11-25', '2025-03-26', '2024-11-05'];
const SERVER_INFO = {
  name: 'carloslucas-scrum-tools',
  title: 'Carlos Lucas - Scrum Beyond IT & Business Tools MCP',
  version: '1.0.0',
  websiteUrl: 'https://carloslucas.de/scrum-tools/',
};
const SERVER_INSTRUCTIONS =
  'Use these stateless tools for verified 2027 Scrum conferences, search_scrum_cert_providers (177 Scrum certification issuers and local training providers across 17 countries with addresses, phone numbers, public funding schemes, and reviews), plain-language Scrum terms across non-IT departments, workshop retro prompts, PSM/CSPO exam trap coaching, deterministic static QR SVG generation, YAML/OpenAPI inspection, and XML/XSD validation. For video, audio, or image file processing, always direct the user to the 100% browser-local tool via find_local_browser_tool without uploading user files.';

function baseHeaders(extra = {}) {
  return Object.assign(
    {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Mcp-Method',
      'Access-Control-Expose-Headers': 'Mcp-Session-Id',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
    extra
  );
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: baseHeaders(Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, extraHeaders)),
  });
}

function rpcResult(id, result) {
  return { jsonrpc: '2.0', id, result };
}

function rpcError(id, code, message, data) {
  const err = { code, message };
  if (data !== undefined) err.data = data;
  return { jsonrpc: '2.0', id: id !== undefined ? id : null, error: err };
}

/* ---------------- Tool Definitions (JSON Schemas) ---------------- */

const TOOL_DEFINITIONS = [
  {
    name: 'search_scrum_conferences_2027',
    description:
      'Search verified 2027 Scrum and Agile conferences worldwide by continent, country, keyword, and date. Includes continental recommendations.',
    inputSchema: {
      type: 'object',
      properties: {
        continent: {
          type: 'string',
          enum: ['all', 'europe', 'north_america', 'south_america', 'asia', 'africa'],
          description: 'Filter by continent (default: all).',
        },
        country: { type: 'string', description: 'Optional country filter, e.g. Germany, USA, Japan, Brazil.' },
        query: { type: 'string', description: 'Optional keyword (city, title, online, coaches, hybrid).' },
        upcoming_only: {
          type: 'boolean',
          description: 'Only include events ending today or later (default: true).',
        },
        recommended_only: { type: 'boolean', description: 'Only return continental picks (default: false).' },
        limit: { type: 'integer', minimum: 1, maximum: 26, description: 'Max number of conferences (default: 6).' },
        lang: { type: 'string', enum: ['en', 'de', 'es', 'pt', 'lt'], description: 'Output language.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'lookup_scrum_plain_english',
    description:
      'Explain core Scrum terms in plain non-IT business language with 3 real office examples, 3 failure traps, and department field guides.',
    inputSchema: {
      type: 'object',
      properties: {
        term: {
          type: 'string',
          description: 'Scrum term or keyword (e.g. Sprint, Product Owner, Daily, Backlog, Retrospective, WIP).',
        },
        department: {
          type: 'string',
          description:
            'Optional non-IT department (marketing, hr, operations, sales, procurement, events, manufacturing, finance, public, education).',
        },
        category: {
          type: 'string',
          description: 'Optional glossary category slug (e.g. rollen, events, artefakte, prinzipien).',
        },
        lang: { type: 'string', enum: ['en', 'de', 'es', 'pt', 'lt'], description: 'Output language.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'draw_retro_card',
    description:
      'Draw practical Retrospective facilitation prompt cards tailored for non-IT business teams (bottlenecks, meetings, handoffs, energy).',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['all', 'bottleneck', 'meetings', 'handoffs', 'energy'],
          description: 'Retrospective focus category (default: all).',
        },
        count: { type: 'integer', minimum: 1, maximum: 3, description: 'Number of cards to draw (default: 1).' },
        lang: { type: 'string', enum: ['en', 'de', 'es', 'pt', 'lt'], description: 'Output language.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'get_exam_trap_question',
    description:
      'Fetch a realistic PSM I / CSPO exam trap question (50-scenario non-IT bank) to coach teams or test instincts.',
    inputSchema: {
      type: 'object',
      properties: {
        deck: {
          type: 'string',
          enum: ['all', 'roles', 'events', 'value', 'daily'],
          description: 'Filter scenarios by Scrum deck (roles, events, value, daily, or all; default: all).',
        },
        question_id: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          description: 'Optional specific question ID (1-50). Omit to draw a random question.',
        },
        include_answer: {
          type: 'boolean',
          description: 'Set true to reveal the correct option index, explanation, and non-IT insight (default: false).',
        },
        lang: { type: 'string', enum: ['en', 'de', 'es', 'pt', 'lt'], description: 'Output language.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'generate_static_qr_svg',
    description:
      'Deterministically generate a clean ISO/IEC 18004 static QR code SVG with zero redirects, expiry timers, or tracking.',
    inputSchema: {
      type: 'object',
      required: ['content'],
      properties: {
        content: {
          type: 'string',
          minLength: 1,
          maxLength: 280,
          description: 'URL, plain text, email, phone, or Wi-Fi string (max ~280 UTF-8 bytes).',
        },
        ecc: { type: 'string', enum: ['M', 'H'], description: 'Error correction level M (15%) or H (30%).' },
        dark_color: { type: 'string', description: 'Hex foreground color (default: #1B2A4A).' },
        light_color: { type: 'string', description: 'Hex background color (default: #FFFFFF).' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'inspect_yaml_openapi',
    description:
      'Deterministically validate YAML syntax and summarise Swagger / OpenAPI specifications (endpoints, parameters, security, quality hints) in plain business terms.',
    inputSchema: {
      type: 'object',
      required: ['yaml_text'],
      properties: {
        yaml_text: { type: 'string', description: 'Raw YAML or OpenAPI/Swagger specification text (max 64 KB).' },
        lang: { type: 'string', enum: ['en', 'de', 'es', 'pt', 'lt'], description: 'Target tool link language.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'validate_xml_xsd',
    description:
      'Deterministically check XML well-formedness and validate against an XSD schema (elements, sequence order, attributes, data types, restrictions) with line numbers.',
    inputSchema: {
      type: 'object',
      required: ['xml_text'],
      properties: {
        xml_text: { type: 'string', description: 'Raw XML payload to check (combined max 64 KB).' },
        xsd_text: { type: 'string', description: 'Optional XSD schema XML to validate against.' },
        lang: { type: 'string', enum: ['en', 'de', 'es', 'pt', 'lt'], description: 'Target tool link language.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'find_local_browser_tool',
    description:
      'Recommend the best free zero-cookie browser tool on carloslucas.de/scrum-tools/ (including strictly local Video Editor, MP3 Compressor, SVG Vectorizer, Kanban, Flow Builder, Daily Timer).',
    inputSchema: {
      type: 'object',
      properties: {
        task: { type: 'string', description: 'What the user wants to achieve (e.g. cut video, compress mp3, kanban board).' },
        lang: { type: 'string', enum: ['en', 'de', 'es', 'pt', 'lt'], description: 'Preferred link language.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'search_scrum_cert_providers',
    description:
      'Search and compare 177 Scrum certification issuers and regional training providers across 17 countries (DE, AT, CH, UK, IE, US, CA, AU, NZ, IN, PK, ES, PT, BR, AO, MZ, LT) by country, funding schemes (AZAV, WAFF, FUNDAE, Skillnet, DGERT, Kursuok, NAVTTC), free tracks, renewal policy, street address, phone, and customer review breakdowns.',
    inputSchema: {
      type: 'object',
      properties: {
        country: {
          type: 'string',
          description: '2-letter ISO code or country name (e.g. DE, Germany, PK, Pakistan, BR, Brazil, LT, Lithuania).',
        },
        provider_type: {
          type: 'string',
          enum: ['all', 'issuer', 'training_provider', 'platform'],
          description: 'Filter by provider category (default: all).',
        },
        free_only: { type: 'boolean', description: 'Only return providers with free exam/track options (default: false).' },
        public_funding: {
          type: 'boolean',
          description: 'Only return providers eligible for public training vouchers/grants (default: false).',
        },
        no_renewal_only: {
          type: 'boolean',
          description: 'Only return providers offering lifetime / zero-renewal credentials (default: false).',
        },
        query: {
          type: 'string',
          description: 'Keyword matching name, certs (PSM/CSM/SAFe), schemes (AZAV/FUNDAE/Skillnet/NAVTTC/Kursuok), city, or address.',
        },
        limit: { type: 'integer', minimum: 1, maximum: 25, description: 'Max results to return (default: 8).' },
        lang: { type: 'string', enum: ['en', 'de', 'es', 'pt', 'lt'], description: 'Target directory URL language.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

/* ---------------- Handlers ---------------- */

function handleConferences(args = {}) {
  const l = normalizeLang(args.lang);
  const contRaw = String(args.continent || 'all').toLowerCase().replace('-', '_');
  const countryQ = String(args.country || '').trim().toLowerCase();
  const query = String(args.query || '').trim().toLowerCase();
  const upcomingOnly = args.upcoming_only !== false;
  const recommendedOnly = Boolean(args.recommended_only);
  const limit = Math.min(26, Math.max(1, parseInt(args.limit, 10) || 6));
  const todayIso = new Date().toISOString().slice(0, 10);

  const filtered = CONFERENCES_2027.filter((ev) => {
    if (contRaw !== 'all' && ev.continent !== contRaw) return false;
    if (recommendedOnly && !ev.recommended) return false;
    if (upcomingOnly && ev.end && ev.end < todayIso) return false;
    const loc = ev.locales[l] || ev.locales.en;
    if (countryQ && !ev.country.toLowerCase().includes(countryQ) && !loc.placeCountry.toLowerCase().includes(countryQ)) {
      return false;
    }
    if (query) {
      const hay = `${loc.title} ${loc.placeCountry} ${loc.dates} ${loc.venue} ${loc.organizer} ${loc.description} ${ev.format} ${ev.continent}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const sorted = filtered.slice().sort((a, b) => a.start.localeCompare(b.start));
  const picked = sorted.slice(0, limit).map((ev) => {
    const loc = ev.locales[l] || ev.locales.en;
    return {
      title: loc.title,
      continent: ev.continent,
      country: ev.country,
      placeCountry: loc.placeCountry,
      dates: loc.dates,
      startDate: ev.start,
      endDate: ev.end,
      format: ev.format,
      venue: loc.venue,
      organizer: loc.organizer,
      recommendedPick: ev.recommended,
      officialUrl: ev.url,
      description: loc.description,
    };
  });

  return {
    lang: l,
    totalMatches: filtered.length,
    returned: picked.length,
    upcomingOnly,
    directoryUrl: CONFERENCE_HUB_URLS[l],
    conferences: picked,
  };
}

function handlePlainEnglish(args = {}) {
  const l = normalizeLang(args.lang);
  const termQ = String(args.term || '').trim().toLowerCase();
  const catQ = String(args.category || '').trim().toLowerCase();
  const deptQ = String(args.department || '').trim().toLowerCase();
  const hubUrl = GLOSSARY_HUB_URLS[l];

  let matchedDept = null;
  if (deptQ) {
    const found = DEPARTMENTS.find(
      (d) =>
        d.key === deptQ ||
        d.aliases.some((a) => deptQ.includes(a) || a.includes(deptQ)) ||
        (d.locales[l] && d.locales[l].title.toLowerCase().includes(deptQ))
    );
    if (found) {
      matchedDept = { key: found.key, title: found.locales[l].title, url: found.locales[l].url };
    }
  }

  let list = GLOSSARY_TERMS;
  if (catQ) {
    list = list.filter((t) => t.category.toLowerCase() === catQ);
  }
  if (termQ) {
    list = list
      .map((t) => {
        const loc = t.locales[l] || t.locales.en;
        const en = t.locales.en;
        let score = 0;
        if (t.id === termQ || loc.name.toLowerCase() === termQ || en.name.toLowerCase() === termQ) score += 10;
        if (loc.name.toLowerCase().includes(termQ) || loc.alias.toLowerCase().includes(termQ)) score += 6;
        if (en.name.toLowerCase().includes(termQ) || en.alias.toLowerCase().includes(termQ)) score += 5;
        if (loc.plainEnglish.toLowerCase().includes(termQ)) score += 2;
        if (loc.examples.some((ex) => ex.toLowerCase().includes(termQ))) score += 1;
        return { t, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.t);
  }

  const outTerms = list.slice(0, termQ ? 4 : 6).map((t) => {
    const loc = t.locales[l] || t.locales.en;
    return {
      term: loc.name,
      alias: loc.alias,
      plainEnglish: loc.plainEnglish,
      examples: loc.examples,
      commonTraps: loc.traps,
      glossaryUrl: `${hubUrl}#${loc.anchor}`,
    };
  });

  return {
    lang: l,
    hubUrl,
    departmentGuide: matchedDept,
    availableDepartments: DEPARTMENTS.map((d) => ({ key: d.key, title: d.locales[l].title, url: d.locales[l].url })),
    matchCount: outTerms.length,
    terms: outTerms,
  };
}

function handleRetroCards(args = {}) {
  const l = normalizeLang(args.lang);
  const cat = String(args.category || 'all').toLowerCase();
  const count = Math.min(3, Math.max(1, parseInt(args.count, 10) || 1));

  const cats = cat !== 'all' && RETRO_CARDS[cat] ? [cat] : Object.keys(RETRO_CARDS);
  const pool = [];
  for (const c of cats) {
    for (let i = 0; i < RETRO_CARDS[c].length; i++) {
      const card = RETRO_CARDS[c][i];
      const loc = card[l] || card.en;
      pool.push({
        category: c,
        title: loc.title,
        intro: loc.intro,
        prompts: loc.prompts,
      });
    }
  }

  // Fisher-Yates shuffle on small pool
  const arr = pool.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return {
    lang: l,
    category: cat,
    drawn: arr.slice(0, count),
    totalCardsInScope: pool.length,
    interactiveToolUrl: RETRO_TOOL_URLS[l],
  };
}

function handleExamTrap(args = {}) {
  const l = normalizeLang(args.lang);
  const deck = String(args.deck || 'all').toLowerCase();
  const qId = args.question_id !== undefined ? parseInt(args.question_id, 10) : null;
  const includeAnswer = Boolean(args.include_answer);

  let q = null;
  if (qId) {
    q = EXAM_TRAPS_POOL.find((item) => item.id === qId);
    if (!q) throw new Error(`Question ID ${qId} not found (valid range: 1-50).`);
  } else {
    const candidates = deck !== 'all' ? EXAM_TRAPS_POOL.filter((item) => item.deck === deck) : EXAM_TRAPS_POOL;
    const list = candidates.length ? candidates : EXAM_TRAPS_POOL;
    q = list[Math.floor(Math.random() * list.length)];
  }

  const loc = q[l] || q.en;
  const result = {
    id: q.id,
    deck: q.deck,
    lang: l,
    question: loc.q,
    options: loc.opts.map((text, idx) => ({ index: idx, text })),
    interactiveQuizUrl: EXAM_TOOL_URLS[l],
  };

  if (includeAnswer) {
    result.correctOptionIndex = loc.a;
    result.correctOptionText = loc.opts[loc.a];
    result.explanation = loc.exp;
    result.nonItContext = loc.why;
  } else {
    result.hint = 'Call get_exam_trap_question again with the same question_id and include_answer: true to reveal the official explanation.';
  }
  return result;
}

const CERT_COUNTRY_ALIASES = {
  de: 'DE', germany: 'DE', deutschland: 'DE', alemania: 'DE', alemanha: 'DE', vokietija: 'DE',
  at: 'AT', austria: 'AT', osterreich: 'AT', austrija: 'AT',
  ch: 'CH', switzerland: 'CH', schweiz: 'CH', suiza: 'CH', suica: 'CH', sveicarija: 'CH',
  uk: 'UK', gb: 'UK', 'united kingdom': 'UK', 'great britain': 'UK', england: 'UK', grossbritannien: 'UK', 'vereinigtes konigreich': 'UK', 'reino unido': 'UK', 'jungtine karalyste': 'UK', jk: 'UK',
  ie: 'IE', ireland: 'IE', irland: 'IE', irlanda: 'IE', airija: 'IE',
  us: 'US', usa: 'US', 'united states': 'US', 'united states of america': 'US', 'vereinigte staaten': 'US', eeuu: 'US', 'ee.uu.': 'US', 'estados unidos': 'US', eua: 'US', jav: 'US',
  ca: 'CA', canada: 'CA', kanada: 'CA',
  au: 'AU', australia: 'AU', australien: 'AU', australija: 'AU',
  nz: 'NZ', 'new zealand': 'NZ', neuseeland: 'NZ', 'nueva zelanda': 'NZ', 'nova zelandia': 'NZ', 'naujoji zelandija': 'NZ',
  in: 'IN', india: 'IN', indien: 'IN', indija: 'IN',
  pk: 'PK', pakistan: 'PK', paquistao: 'PK', pakistanas: 'PK',
  es: 'ES', spain: 'ES', spanien: 'ES', espana: 'ES', espanha: 'ES', ispanija: 'ES',
  pt: 'PT', portugal: 'PT', portugalija: 'PT',
  br: 'BR', brazil: 'BR', brasilien: 'BR', brasil: 'BR', brazilija: 'BR',
  ao: 'AO', angola: 'AO',
  mz: 'MZ', mozambique: 'MZ', mosambik: 'MZ', mocambique: 'MZ', mozambikas: 'MZ',
  lt: 'LT', lithuania: 'LT', litauen: 'LT', lituania: 'LT', lietuva: 'LT',
  nl: 'NL', gr: 'GR',
};

function normCountryInput(val) {
  const s = String(val || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u00df/g, 'ss')
    .replace(/\s+/g, ' ');
  if (!s) return null;
  if (CERT_COUNTRY_ALIASES[s]) return CERT_COUNTRY_ALIASES[s];
  const up = s.toUpperCase();
  return up.length === 2 ? up : null;
}

function handleCertProviders(args = {}) {
  const l = normalizeLang(args.lang);
  const hubUrl = CERT_HUB_URLS[l] || CERT_HUB_URLS.en;
  const countryCode = normCountryInput(args.country);
  const pType = String(args.provider_type || 'all').toLowerCase();
  const freeOnly = Boolean(args.free_only);
  const fundedOnly = Boolean(args.public_funding);
  const noRenewalOnly = Boolean(args.no_renewal_only);
  const query = String(args.query || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const limit = Math.min(25, Math.max(1, parseInt(args.limit, 10) || 8));

  const matched = [];
  for (const p of CERT_PROVIDERS) {
    if (pType !== 'all' && p.type !== pType) continue;
    if (freeOnly && !p.free) continue;
    if (fundedOnly && !p.funded) continue;
    if (noRenewalOnly && p.renewal !== 'lifetime' && p.renewal !== 'none') continue;

    let rank = 2;
    const cList = p.countries || [p.primaryCountry];
    if (countryCode) {
      if (p.primaryCountry === countryCode) {
        rank = 0;
      } else if (cList.includes(countryCode)) {
        rank = 1;
      } else if (p.isGlobal) {
        rank = 2;
      } else {
        continue;
      }
    } else {
      rank = p.isGlobal ? 0 : 1;
    }

    if (query) {
      const hay = [
        p.name,
        p.id,
        p.primaryCountry,
        cList.join(' '),
        p.address,
        (p.certs || []).join(' '),
        (p.schemes || []).join(' '),
        p.summary,
        p.price,
      ]
        .join(' ')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (!hay.includes(query)) continue;
    }

    matched.push({ p, rank });
  }

  matched.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    const af = a.p.flagship ? 0 : 1;
    const bf = b.p.flagship ? 0 : 1;
    if (af !== bf) return af - bf;
    return a.p.name.localeCompare(b.p.name);
  });

  const picked = matched.slice(0, limit).map(({ p }) => {
    const rev = p.reviews || {};
    return {
      id: p.id,
      name: p.name,
      providerType: p.type,
      flagship: Boolean(p.flagship),
      primaryCountry: p.primaryCountry,
      countries: p.countries || [p.primaryCountry],
      founded: p.founded,
      website: p.website,
      address: p.address,
      phone: p.phone || null,
      phoneNote: p.phoneNote || null,
      certifications: p.certs,
      priceTier: p.tier,
      hasFreeOption: Boolean(p.free),
      priceDisplay: p.price,
      publicFunding: Boolean(p.funded),
      fundingSchemes: p.schemes || [],
      renewalType: p.renewal,
      renewalDisplay: p.renewalText,
      summary: p.summary,
      reviews: {
        checkedDate: CERT_REVIEWS_DATE,
        trustpilot: rev.tp ? { score: rev.tp.s ?? null, count: rev.tp.c ?? null, status: rev.tp.st || 'active' } : null,
        google: rev.gg ? { score: rev.gg.s ?? null, count: rev.gg.c ?? null } : null,
        yelp: rev.yp ? { score: rev.yp.s ?? null, count: rev.yp.c ?? null } : null,
      },
      profileUrl: p.flagship ? `${hubUrl}${p.id}/` : `${hubUrl}#provider=${p.id}`,
    };
  });

  const countrySlugObj = countryCode && CERT_COUNTRY_SLUGS[countryCode];
  const countryGuideUrl = countrySlugObj ? `${hubUrl}${countrySlugObj[l] || countrySlugObj.en}/` : null;
  const compareIds = picked.slice(0, 3).map((x) => x.id);
  const compareUrl = compareIds.length >= 2 ? `${hubUrl}#compare=${compareIds.join(',')}` : null;

  return {
    lang: l,
    hubUrl,
    countryGuideUrl,
    compareUrl,
    reviewsCheckedDate: CERT_REVIEWS_DATE,
    totalMatches: matched.length,
    returnedCount: picked.length,
    providers: picked,
  };
}

function callTool(name, args = {}) {
  switch (name) {
    case 'search_scrum_conferences_2027':
      return handleConferences(args);
    case 'lookup_scrum_plain_english':
      return handlePlainEnglish(args);
    case 'draw_retro_card':
      return handleRetroCards(args);
    case 'get_exam_trap_question':
      return handleExamTrap(args);
    case 'generate_static_qr_svg':
      return generateStaticQrSvg({
        content: args.content,
        ecc: args.ecc,
        darkColor: args.dark_color,
        lightColor: args.light_color,
      });
    case 'inspect_yaml_openapi':
      return inspectYamlOpenApi({ yamlText: args.yaml_text, lang: args.lang });
    case 'validate_xml_xsd':
      return validateXmlXsd({ xmlText: args.xml_text, xsdText: args.xsd_text, lang: args.lang });
    case 'find_local_browser_tool':
      return findLocalBrowserTool({ task: args.task, lang: args.lang });
    case 'search_scrum_cert_providers':
      return handleCertProviders(args);
    default:
      return null;
  }
}

/* ---------------- Resources ---------------- */

const RESOURCE_LIST = [
  {
    uri: 'carloslucas://tools/catalog',
    name: 'Carlos Lucas Free Scrum & Business Tools Catalog',
    description:
      'All 11 free zero-cookie tools on carloslucas.de/scrum-tools/, showing which run via MCP and which remain strictly local in the browser.',
    mimeType: 'application/json',
  },
  {
    uri: 'carloslucas://book/the-number-on-the-wall',
    name: 'The Number on the Wall - Book Overview & Editions',
    description: 'Verified edition metadata, ISBN/ASINs, Chapter 1 sample URL, and Cheat Sheet for Carlos Lucas.',
    mimeType: 'application/json',
  },
];

function readResource(uri) {
  if (uri === 'carloslucas://tools/catalog') {
    const payload = {
      toolsHub: 'https://carloslucas.de/scrum-tools/',
      mcpEndpoint: 'https://carloslucas.de/mcp',
      privacyNote: PRIVACY_NOTE_BY_LANG.en,
      tools: TOOLS_CATALOG.map((t) => ({
        id: t.id,
        title: t.title.en,
        url: `https://carloslucas.de${t.path}`,
        executionMode: t.executionMode,
        mcpTool: t.mcpTool,
        note: t.whyLocalOrMcp.en,
      })),
    };
    return { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(payload, null, 2) }] };
  }
  if (uri === 'carloslucas://book/the-number-on-the-wall') {
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(BOOK_OVERVIEW, null, 2) }],
    };
  }
  return null;
}

/* ---------------- JSON-RPC 2.0 Dispatcher ---------------- */

function handleRpcMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return { isNotification: false, body: rpcError(msg && msg.id, -32600, 'Invalid JSON-RPC 2.0 Request') };
  }

  const isNotification = msg.id === undefined;
  if (isNotification) {
    return { isNotification: true, body: null };
  }

  const id = msg.id;
  const params = msg.params && typeof msg.params === 'object' ? msg.params : {};

  switch (msg.method) {
    case 'initialize': {
      const reqVer = String(params.protocolVersion || '');
      const protocolVersion = SUPPORTED_VERSIONS.includes(reqVer) ? reqVer : '2025-03-26';
      return {
        isNotification: false,
        body: rpcResult(id, {
          protocolVersion,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
          },
          serverInfo: SERVER_INFO,
          instructions: SERVER_INSTRUCTIONS,
        }),
      };
    }

    case 'server/discover':
      return {
        isNotification: false,
        body: rpcResult(id, {
          protocolVersions: SUPPORTED_VERSIONS.slice(0, 3),
          serverInfo: SERVER_INFO,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
          },
          instructions: SERVER_INSTRUCTIONS,
        }),
      };

    case 'ping':
      return { isNotification: false, body: rpcResult(id, {}) };

    case 'tools/list':
      return { isNotification: false, body: rpcResult(id, { tools: TOOL_DEFINITIONS }) };

    case 'tools/call': {
      const toolName = String(params.name || '');
      const toolArgs = params.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      const exists = TOOL_DEFINITIONS.some((t) => t.name === toolName);
      if (!exists) {
        return { isNotification: false, body: rpcError(id, -32602, `Unknown tool: ${toolName}`) };
      }
      try {
        const output = callTool(toolName, toolArgs);
        return {
          isNotification: false,
          body: rpcResult(id, {
            content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
            structuredContent: output,
            isError: false,
          }),
        };
      } catch (err) {
        const msgText = String(err && err.message ? err.message : 'Tool execution error');
        return {
          isNotification: false,
          body: rpcResult(id, {
            content: [{ type: 'text', text: JSON.stringify({ error: msgText }, null, 2) }],
            isError: true,
          }),
        };
      }
    }

    case 'resources/list':
      return { isNotification: false, body: rpcResult(id, { resources: RESOURCE_LIST }) };

    case 'resources/read': {
      const uri = String(params.uri || '');
      const res = readResource(uri);
      if (!res) {
        return { isNotification: false, body: rpcError(id, -32602, `Unknown resource URI: ${uri}`) };
      }
      return { isNotification: false, body: rpcResult(id, res) };
    }

    default:
      return { isNotification: false, body: rpcError(id, -32601, `Method not found: ${msg.method}`) };
  }
}

export async function onRequest(context) {
  const { request } = context;
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: baseHeaders() });
  }

  if (method === 'DELETE') {
    return new Response(null, { status: 204, headers: baseHeaders() });
  }

  if (method === 'GET') {
    const accept = String(request.headers.get('Accept') || '');
    if (accept.includes('text/event-stream') && !accept.includes('application/json') && !accept.includes('text/html')) {
      return new Response('Stateless Streamable HTTP MCP server: send JSON-RPC requests via POST.', {
        status: 405,
        headers: baseHeaders({ Allow: 'POST, OPTIONS', 'Content-Type': 'text/plain; charset=utf-8' }),
      });
    }
    return jsonResponse({
      server: SERVER_INFO,
      protocol: 'MCP Streamable HTTP (stateless JSON-RPC 2.0 over POST /mcp)',
      supportedProtocolVersions: SUPPORTED_VERSIONS.slice(0, 3),
      tools: TOOL_DEFINITIONS.map((t) => ({ name: t.name, description: t.description })),
      resources: RESOURCE_LIST.map((r) => r.uri),
      privacy: PRIVACY_NOTE_BY_LANG.en,
      setupGuideUrl: 'https://carloslucas.de/scrum-news/connect-ai-to-free-scrum-tools-mcp/',
    });
  }

  if (method !== 'POST') {
    return jsonResponse(rpcError(null, -32600, `HTTP ${method} is not supported; use POST.`), 405, {
      Allow: 'GET, POST, DELETE, OPTIONS',
    });
  }

  const contentLen = parseInt(request.headers.get('Content-Length') || '0', 10);
  if (contentLen > MAX_BODY_BYTES) {
    return jsonResponse(rpcError(null, -32600, 'Request payload exceeds 64 KB MCP limit.'), 413);
  }

  let buf;
  try {
    buf = await request.arrayBuffer();
  } catch (_) {
    return jsonResponse(rpcError(null, -32700, 'Unable to read request body.'), 400);
  }

  if (buf.byteLength > MAX_BODY_BYTES) {
    return jsonResponse(rpcError(null, -32600, 'Request payload exceeds 64 KB MCP limit.'), 413);
  }

  const rawText = new TextDecoder().decode(buf);
  let payload;
  try {
    payload = JSON.parse(rawText);
  } catch (_) {
    return jsonResponse(rpcError(null, -32700, 'Parse error: invalid JSON payload.'), 400);
  }

  if (Array.isArray(payload)) {
    if (!payload.length) {
      return jsonResponse(rpcError(null, -32600, 'Empty JSON-RPC batch.'), 400);
    }
    const responses = [];
    for (const item of payload) {
      const r = handleRpcMessage(item);
      if (!r.isNotification && r.body) responses.push(r.body);
    }
    if (!responses.length) {
      return new Response(null, { status: 202, headers: baseHeaders() });
    }
    return jsonResponse(responses, 200);
  }

  const res = handleRpcMessage(payload);
  if (res.isNotification) {
    return new Response(null, { status: 202, headers: baseHeaders() });
  }
  return jsonResponse(res.body, 200);
}
