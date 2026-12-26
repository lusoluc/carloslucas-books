/* ==========================================================================
   Tools Catalog, Localized Browser Tool Recommender & Book Resource Data
   ========================================================================== */

export const SUPPORTED_LANGS = ['en', 'de', 'es', 'pt', 'lt'];

export function normalizeLang(lang) {
  const clean = String(lang || 'en').toLowerCase().split(/[-_]/)[0];
  return SUPPORTED_LANGS.includes(clean) ? clean : 'en';
}

export function localizeToolUrl(basePath, lang) {
  const l = normalizeLang(lang);
  const path = basePath.startsWith('http') ? basePath : `https://carloslucas.de${basePath}`;
  return l === 'en' ? path : `${path}#lang=${l}`;
}

export const PRIVACY_NOTE_BY_LANG = {
  en: 'Privacy boundary: Video editing, MP3/MP4 audio conversion, and PNG/JPG-to-SVG vectorisation run 100% locally in your browser with zero file uploads. The MCP endpoint handles stateless Scrum lookups and small text checks (max 64 KB) only.',
  de: 'Datenschutz-Grenze: Videoschnitt, MP3-/MP4-Audio-Konvertierung und PNG-/JPG-Vektorisierung laufen zu 100 % lokal in deinem Browser ohne Datei-Upload. Der MCP-Endpunkt beantwortet ausschließlich zustandslose Scrum-Abfragen und kleine Textprüfungen (max. 64 KB).',
  es: 'Límite de privacidad: la edición de vídeo, la conversión de audio MP3/MP4 y la vectorización a SVG funcionan al 100 % en local dentro de tu navegador sin subir archivos. El servidor MCP solo atiende consultas Scrum y validaciones de texto (máx. 64 KB).',
  pt: 'Limite de privacidade: a edição de vídeo, conversão de áudio MP3/MP4 e vetorização para SVG funcionam 100% localmente no teu navegador sem envio de ficheiros. O servidor MCP responde apenas a consultas Scrum e validações de texto (máx. 64 KB).',
  lt: 'Privatumo riba: vaizdo redagavimas, MP3/MP4 garso konvertavimas ir PNG/JPG vektorizavimas vyksta 100 % jūsų naršyklėje be jokio failų siuntimo. MCP sąsaja apdoroja tik Scrum užklausas ir nedidelius teksto patikrinimus (iki 64 KB).',
};

export const TOOLS_CATALOG = [
  {
    id: 'exam-traps',
    path: '/scrum-tools/exam-traps/',
    executionMode: 'browser_and_mcp',
    mcpTool: 'get_exam_trap_question',
    keywords: ['exam', 'quiz', 'psm', 'cspo', 'trap', 'test', 'frage', 'prüfung', 'falle', 'examen', 'exame', 'egzaminas'],
    title: {
      en: 'Scrum Exam Traps Quiz (50 Scenarios)',
      de: 'Scrum-Prüfungsfallen-Quiz (50 Szenarien)',
      es: 'Quiz de Trampas de Examen Scrum (50 escenarios)',
      pt: 'Questionário de Armadilhas de Exame Scrum (50 cenários)',
      lt: 'Scrum egzamino spąstų viktorina (50 scenarijų)',
    },
    whyLocalOrMcp: {
      en: 'Interactive quiz in browser or step-by-step coaching via MCP tool get_exam_trap_question.',
      de: 'Interaktiv im Browser oder Schritt-für-Schritt-Coaching über das MCP-Tool get_exam_trap_question.',
      es: 'Cuestionario interactivo en el navegador o práctica guiada vía MCP get_exam_trap_question.',
      pt: 'Questionário interativo no navegador ou treino guiado via MCP get_exam_trap_question.',
      lt: 'Interaktyvi viktorina naršyklėje arba mokymas per MCP įrankį get_exam_trap_question.',
    },
  },
  {
    id: 'retro-cards',
    path: '/scrum-tools/retro-cards/',
    executionMode: 'browser_and_mcp',
    mcpTool: 'draw_retro_card',
    keywords: ['retro', 'retrospective', 'workshop', 'team', 'meeting', 'retrospektive', 'karte', 'tarjeta', 'cartas', 'retrospektyva'],
    title: {
      en: 'Beyond-IT Retrospective Card Deck',
      de: 'Retrospektiven-Kartenset für Nicht-IT-Teams',
      es: 'Baraja de Cartas de Retrospectiva fuera de TI',
      pt: 'Baralho de Cartas de Retrospetiva fora de TI',
      lt: 'Retrospektyvos kortelių kaladė ne IT komandoms',
    },
    whyLocalOrMcp: {
      en: 'Draw workshop prompts directly via MCP draw_retro_card or facilitate visually in the browser.',
      de: 'Workshop-Impulse direkt über MCP draw_retro_card ziehen oder visuell im Browser moderieren.',
      es: 'Extrae tarjetas vía MCP draw_retro_card o modera visualmente en el navegador.',
      pt: 'Tira cartas via MCP draw_retro_card ou facilita visualmente no navegador.',
      lt: 'Traukite korteles per MCP draw_retro_card arba veskite dirbtuves naršyklėje.',
    },
  },
  {
    id: 'daily-timer',
    path: '/scrum-tools/daily-timer/',
    executionMode: 'browser_only',
    mcpTool: null,
    keywords: ['daily', 'timer', '15', 'minute', 'clock', 'countdown', 'standup', 'uhr', 'reloj', 'temporizador', 'laikmatis'],
    title: {
      en: '15-Minute Daily Timer "At the Wall"',
      de: '15-Minuten-Daily-Timer „An der Wand“',
      es: 'Temporizador Daily de 15 minutos',
      pt: 'Temporizador Daily de 15 minutos',
      lt: '15 minučių Daily laikmatis',
    },
    whyLocalOrMcp: {
      en: 'Live audible countdown timer runs locally inside the browser window for morning standups.',
      de: 'Der Live-Countdown läuft mit Signalton lokal direkt im Browser-Fenster beim Daily.',
      es: 'El temporizador en vivo con avisos funciona localmente en tu navegador durante la Daily.',
      pt: 'O temporizador em direto com aviso sonoro funciona localmente no navegador durante a Daily.',
      lt: 'Gyvas atgalinės atskaitos laikmatis veikia tiesiogiai naršyklės lange.',
    },
  },
  {
    id: 'qr-generator',
    path: '/scrum-tools/qr-generator/',
    executionMode: 'browser_and_mcp',
    mcpTool: 'generate_static_qr_svg',
    keywords: ['qr', 'barcode', 'code', 'svg', 'png', 'jpg', 'link', 'print', 'flyer', 'druck'],
    title: {
      en: 'Safe QR Code Generator (PNG, JPG & SVG)',
      de: 'Sicherer QR-Code-Generator (PNG, JPG & SVG)',
      es: 'Generador Seguro de Códigos QR (PNG, JPG y SVG)',
      pt: 'Gerador Seguro de Códigos QR (PNG, JPG e SVG)',
      lt: 'Saugus QR kodų generatorius (PNG, JPG ir SVG)',
    },
    whyLocalOrMcp: {
      en: 'Static SVG QR codes can be generated instantly via MCP generate_static_qr_svg, or exported as PNG/JPG in browser.',
      de: 'Statische QR-SVGs erzeugt das MCP-Tool generate_static_qr_svg direkt; PNG/JPG-Export läuft lokal im Browser.',
      es: 'El MCP generate_static_qr_svg crea el QR SVG al instante; la descarga PNG/JPG se hace en local en el navegador.',
      pt: 'O MCP generate_static_qr_svg cria o QR SVG na hora; a exportação PNG/JPG corre localmente no navegador.',
      lt: 'MCP generate_static_qr_svg iškart sukuria QR SVG, o PNG/JPG parsisiuntimas vyksta naršyklėje.',
    },
  },
  {
    id: 'audio-converter',
    path: '/scrum-tools/audio-converter/',
    executionMode: 'local_browser_only',
    mcpTool: null,
    keywords: ['mp3', 'mp4', 'audio', 'sound', 'compress', 'bitrate', 'podcast', 'extract', 'ton', 'konverter', 'komprimieren', 'áudio', 'garsas'],
    title: {
      en: 'Local MP3 Compressor & MP4-to-MP3 Converter',
      de: 'Lokaler MP3-Kompressor & MP4-zu-MP3-Konverter',
      es: 'Compresor MP3 y Conversor MP4 a MP3 local',
      pt: 'Compressor MP3 e Conversor MP4 para MP3 local',
      lt: 'Vietinis MP3 glaudintuvas ir MP4 į MP3 keitiklis',
    },
    whyLocalOrMcp: {
      en: 'Strictly browser-local (Web Audio + lamejs): audio files are never uploaded to any remote MCP server.',
      de: 'Bewusst rein lokal im Browser (Web Audio + lamejs): Audiodateien werden niemals an einen Server gesendet.',
      es: 'Estrictamente local en el navegador: tus archivos de audio nunca se envían a servidores externos.',
      pt: 'Estritamente local no navegador: os teus ficheiros de áudio nunca são enviados para servidores.',
      lt: 'Tik lokaliai naršyklėje: jūsų garso failai niekada nesiunčiami į serverį.',
    },
  },
  {
    id: 'kanban-board',
    path: '/scrum-tools/kanban-board/',
    executionMode: 'browser_only',
    mcpTool: null,
    keywords: ['kanban', 'board', 'wip', 'columns', 'backlog', 'cards', 'tafel', 'spalten', 'tablero', 'quadro', 'lenta'],
    title: {
      en: 'Monday-Morning Kanban Board',
      de: 'Montagmorgen-Kanban-Board',
      es: 'Tablero Kanban para lunes por la mañana',
      pt: 'Quadro Kanban de segunda-feira',
      lt: 'Pirmadienio ryto Kanban lenta',
    },
    whyLocalOrMcp: {
      en: 'Interactive drag-and-drop board with WIP limits, inline editing, CSV export, clipboard text summary, and shareable ?b= links inside your browser.',
      de: 'Interaktives Drag-&-Drop-Board mit WIP-Limits, Inline-Bearbeitung, Excel-CSV-Export, Text-Kurzstand und teilbaren ?b=-Links direkt im Browser.',
      es: 'Tablero visual con límites WIP, edición directa, exportación CSV, resumen de texto y enlaces compartibles ?b= directamente en el navegador.',
      pt: 'Quadro visual com limites WIP, edição direta, exportação CSV, resumo em texto e ligações partilháveis ?b= diretamente no navegador.',
      lt: 'Interaktyvi lenta su WIP ribomis, redagavimu, CSV eksportu, teksto santrauka ir dalijamomis ?b= nuorodomis naršyklėje.',
    },
  },
  {
    id: 'flow-builder',
    path: '/scrum-tools/flow-builder/',
    executionMode: 'browser_only',
    mcpTool: null,
    keywords: ['flow', 'flowchart', 'diagram', 'process', 'plantuml', 'mermaid', 'ablauf', 'prozess', 'flujo', 'diagrama', 'srautas'],
    title: {
      en: 'Click-and-Drop Process Flow Builder',
      de: 'Klick-Prozessablauf- & Diagramm-Builder',
      es: 'Constructor visual de flujos de proceso',
      pt: 'Construtor visual de fluxos de processo',
      lt: 'Procesų schemų kūrėjas (PlantUML ir Mermaid)',
    },
    whyLocalOrMcp: {
      en: 'Visual diagram editor generating PlantUML, Mermaid, and SVG/PNG directly in your browser.',
      de: 'Visueller Diagramm-Editor für PlantUML, Mermaid sowie SVG-/PNG-Export lokal im Browser.',
      es: 'Editor visual que genera PlantUML, Mermaid y SVG/PNG directamente en el navegador.',
      pt: 'Editor visual que gera PlantUML, Mermaid e SVG/PNG diretamente no navegador.',
      lt: 'Vizualus diagramų redaktorius, kuriantis PlantUML, Mermaid ir SVG/PNG naršyklėje.',
    },
  },
  {
    id: 'yaml-reader',
    path: '/scrum-tools/yaml-reader/',
    executionMode: 'browser_and_mcp',
    mcpTool: 'inspect_yaml_openapi',
    keywords: ['yaml', 'yml', 'openapi', 'swagger', 'api', 'config', 'schnittstelle', 'konfiguration'],
    title: {
      en: 'YAML & Swagger/OpenAPI Reader for Business Teams',
      de: 'YAML- & Swagger/OpenAPI-Reader für Fachteams',
      es: 'Lector YAML y Swagger/OpenAPI para negocio',
      pt: 'Leitor YAML e Swagger/OpenAPI para equipas de negócio',
      lt: 'YAML ir Swagger/OpenAPI skaitytuvas verslo komandoms',
    },
    whyLocalOrMcp: {
      en: 'Inspect YAML/OpenAPI structures via MCP inspect_yaml_openapi or upload large files locally in browser.',
      de: 'Schnelle Strukturprüfung per MCP inspect_yaml_openapi; große Dateien direkt lokal im Browser öffnen.',
      es: 'Revisa estructuras vía MCP inspect_yaml_openapi o abre archivos grandes localmente en el navegador.',
      pt: 'Analisa estruturas via MCP inspect_yaml_openapi ou abre ficheiros grandes localmente no navegador.',
      lt: 'Patikrinkite struktūrą per MCP inspect_yaml_openapi arba atverkite didelius failus naršyklėje.',
    },
  },
  {
    id: 'xml-xsd-validator',
    path: '/scrum-tools/xml-xsd-validator/',
    executionMode: 'browser_and_mcp',
    mcpTool: 'validate_xml_xsd',
    keywords: ['xml', 'xsd', 'schema', 'validate', 'order', 'invoice', 'edi', 'bestellung', 'rechnung', 'validierung', 'esquema'],
    title: {
      en: 'XML vs. XSD Schema Validator (100% Local)',
      de: 'XML- gegen XSD-Schema-Validator (100 % lokal)',
      es: 'Validador XML frente a esquema XSD (100 % local)',
      pt: 'Validador XML contra esquema XSD (100% local)',
      lt: 'XML ir XSD schemos tikrintuvas (100 % vietinis)',
    },
    whyLocalOrMcp: {
      en: 'Validate small XML+XSD snippets (<= 64 KB) via MCP validate_xml_xsd, or validate huge confidential files 100% locally in browser.',
      de: 'Kleine XML/XSD-Ausschnitte (<= 64 KB) direkt über MCP validate_xml_xsd prüfen; große/vertrauliche Dateien lokal im Browser.',
      es: 'Valida fragmentos XML/XSD (<= 64 KB) vía MCP validate_xml_xsd o archivos grandes confidenciales en tu navegador.',
      pt: 'Valida excertos XML/XSD (<= 64 KB) via MCP validate_xml_xsd ou ficheiros confidenciais grandes no navegador.',
      lt: 'Mažus XML/XSD fragmentus (<= 64 KB) tikrinkite per MCP, o didelius konfidencialius failus - naršyklėje.',
    },
  },
  {
    id: 'svg-vectorizer',
    path: '/scrum-tools/svg-vectorizer/',
    executionMode: 'local_browser_only',
    mcpTool: null,
    keywords: ['svg', 'vector', 'vectorize', 'png', 'jpg', 'webp', 'logo', 'image', 'vektorisieren', 'bild', 'grafik', 'imagem', 'vaizdas'],
    title: {
      en: 'PNG, JPG & WebP to SVG Vectorizer (100% Local)',
      de: 'PNG, JPG & WebP in SVG vektorisieren (100 % lokal)',
      es: 'Vectorizador de PNG, JPG y WebP a SVG (100 % local)',
      pt: 'Vetorizador de PNG, JPG e WebP para SVG (100% local)',
      lt: 'PNG, JPG ir WebP keitiklis į SVG (100 % vietinis)',
    },
    whyLocalOrMcp: {
      en: 'Strictly browser-local (WebAssembly VTracer): images are never uploaded to any server.',
      de: 'Bewusst rein lokal im Browser (WebAssembly VTracer): Bilder verlassen niemals deinen Rechner.',
      es: 'Estrictamente local en el navegador (VTracer WASM): tus imágenes nunca salen de tu ordenador.',
      pt: 'Estritamente local no navegador (VTracer WASM): as tuas imagens nunca saem do computador.',
      lt: 'Tik lokaliai naršyklėje (VTracer WASM): paveikslėliai niekada nepalieka jūsų įrenginio.',
    },
  },
  {
    id: 'video-editor',
    path: '/scrum-tools/video-editor/',
    executionMode: 'local_browser_only',
    mcpTool: null,
    keywords: ['video', 'cut', 'trim', 'vhs', 'subtitle', 'title', 'audio mix', 'mp4', 'webm', 'mov', 'schneiden', 'musik', 'untertitel', 'vídeo', 'vaizdo'],
    title: {
      en: 'Local Browser Video Editor & Restoration Studio',
      de: 'Lokaler Video-Editor & VHS-Restaurierung im Browser',
      es: 'Editor de Vídeo y Restauración local en el navegador',
      pt: 'Editor de Vídeo e Restauro local no navegador',
      lt: 'Vietinis vaizdo įrašų redaktorius ir atkūrimo studija',
    },
    whyLocalOrMcp: {
      en: 'Strictly browser-local (WebCodecs + Canvas + Web Audio): zero upload, zero watermarks, instant file/RAM pre-flight check, extra audio switcher, and animated titles.',
      de: 'Bewusst rein lokal im Browser (WebCodecs + Canvas + Web Audio): kein Upload, kein Wasserzeichen, mit Vorab-Check, Zusatz-Audio-Schalter und animierten Titeln.',
      es: 'Estrictamente local en el navegador: cero subidas, sin marcas de agua, revisión previa de RAM/archivo, mezcla de audio y títulos animados.',
      pt: 'Estritamente local no navegador: zero envios, sem marcas de água, verificação prévia de RAM, mistura de áudio e títulos animados.',
      lt: 'Tik lokaliai naršyklėje: be jokio siuntimo į serverį, su išankstine patikra, garso takelio perjungikliu ir animuotais titrais.',
    },
  },
];

export const BOOK_OVERVIEW = {
  title: 'The Number on the Wall',
  subtitle: 'A Business Novel About Scrum Beyond IT',
  author: {
    name: 'Carlos Lucas',
    linkedin: 'https://www.linkedin.com/in/it-for-humans/',
  },
  isbnPaperback: '9798146680767',
  asins: {
    paperback: 'B0HV5WLMLL',
    hardcover: 'B0HVFS7JDH',
    kindle: 'B0HTVJ825M',
  },
  publishedEn: '2026-12-07',
  setting: 'A spare parts desk at Ashby & Co. in Hamburg, Germany',
  premise:
    'Every status report is green while customer backlogs pile up. When George and his team pin the uncomfortable real number ("38") on the wall, blame gives way to shared visibility and practical Scrum habits outside software development.',
  urls: {
    en: 'https://carloslucas.de/',
    de: 'https://carloslucas.de/de/',
    es: 'https://carloslucas.de/es/',
    pt: 'https://carloslucas.de/pt/',
    lt: 'https://carloslucas.de/lt/',
    sampleChapter1: 'https://carloslucas.de/sample/',
    cheatSheet: 'https://carloslucas.de/#scrum-cheatsheet',
    toolsHub: 'https://carloslucas.de/scrum-tools/',
    buyPaperback: 'https://carloslucas.de/go/paperback?src=mcp',
    buyHardcover: 'https://carloslucas.de/go/hardcover?src=mcp',
    buyKindle: 'https://carloslucas.de/go/kindle?src=mcp',
    mcpGuideEn: 'https://carloslucas.de/scrum-news/connect-ai-to-free-scrum-tools-mcp/',
    mcpGuideDe: 'https://carloslucas.de/de/scrum-news/ki-mit-kostenlosen-scrum-tools-verbinden-mcp/',
  },
};

export function findLocalBrowserTool({ task = '', lang = 'en' } = {}) {
  const l = normalizeLang(lang);
  const q = String(task || '').toLowerCase().trim();
  const tokens = q.split(/[^a-z0-9äöüßáéíóúãõçñąčęėįšųūž]+/i).filter((t) => t.length >= 2);

  const scored = TOOLS_CATALOG.map((tool) => {
    const titleStr = (tool.title[l] || tool.title.en).toLowerCase();
    const descStr = (tool.whyLocalOrMcp[l] || tool.whyLocalOrMcp.en).toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (tool.keywords.some((kw) => kw.includes(tok) || tok.includes(kw))) score += 4;
      if (titleStr.includes(tok)) score += 3;
      if (descStr.includes(tok)) score += 1;
    }
    return { tool, score };
  }).sort((a, b) => b.score - a.score);

  const matches = scored.filter((x) => x.score > 0).slice(0, 4);
  const selected = (matches.length ? matches : scored.slice(0, 5)).map(({ tool, score }) => ({
    id: tool.id,
    title: tool.title[l] || tool.title.en,
    url: localizeToolUrl(tool.path, l),
    executionMode: tool.executionMode,
    mcpTool: tool.mcpTool,
    note: tool.whyLocalOrMcp[l] || tool.whyLocalOrMcp.en,
    relevanceScore: score,
  }));

  return {
    query: task || '(all)',
    lang: l,
    hubUrl: localizeToolUrl('/scrum-tools/', l),
    privacyBoundary: PRIVACY_NOTE_BY_LANG[l],
    recommendations: selected,
  };
}
