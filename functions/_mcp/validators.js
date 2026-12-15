/* ==========================================================================
   Deterministic YAML/OpenAPI Inspector & Pure-JS XML vs. XSD Schema Validator
   Runs cleanly in Cloudflare Pages Functions / Workers (no DOMParser required).
   ========================================================================== */

import { load, JSON_SCHEMA } from './vendor/js-yaml.js';

const MAX_INPUT_BYTES = 64 * 1024;
const XSD_NS = 'http://www.w3.org/2001/XMLSchema';

const TOOL_URLS = {
  yaml: {
    en: 'https://carloslucas.de/scrum-tools/yaml-reader/',
    de: 'https://carloslucas.de/scrum-tools/yaml-reader/#lang=de',
    es: 'https://carloslucas.de/scrum-tools/yaml-reader/#lang=es',
    pt: 'https://carloslucas.de/scrum-tools/yaml-reader/#lang=pt',
    lt: 'https://carloslucas.de/scrum-tools/yaml-reader/#lang=lt',
  },
  xml: {
    en: 'https://carloslucas.de/scrum-tools/xml-xsd-validator/',
    de: 'https://carloslucas.de/scrum-tools/xml-xsd-validator/#lang=de',
    es: 'https://carloslucas.de/scrum-tools/xml-xsd-validator/#lang=es',
    pt: 'https://carloslucas.de/scrum-tools/xml-xsd-validator/#lang=pt',
    lt: 'https://carloslucas.de/scrum-tools/xml-xsd-validator/#lang=lt',
  },
};

function byteLength(str) {
  return new TextEncoder().encode(str).length;
}

function measureDepth(val, cur = 0) {
  if (cur > 30 || val === null || typeof val !== 'object') return cur;
  let maxD = cur;
  if (Array.isArray(val)) {
    for (let i = 0; i < Math.min(val.length, 50); i++) {
      maxD = Math.max(maxD, measureDepth(val[i], cur + 1));
    }
  } else {
    const keys = Object.keys(val);
    for (let i = 0; i < Math.min(keys.length, 50); i++) {
      maxD = Math.max(maxD, measureDepth(val[keys[i]], cur + 1));
    }
  }
  return maxD;
}

export function inspectYamlOpenApi({ yamlText, lang = 'en' } = {}) {
  const raw = String(yamlText || '');
  const cleanLang = ['en', 'de', 'es', 'pt', 'lt'].includes(lang) ? lang : 'en';
  const browserToolUrl = TOOL_URLS.yaml[cleanLang];

  if (!raw.trim()) {
    return { valid: false, error: { message: 'yaml_text must not be empty.' }, browserToolUrl };
  }
  if (byteLength(raw) > MAX_INPUT_BYTES) {
    return {
      valid: false,
      error: { message: 'Input exceeds 64 KB MCP limit. Use the local browser YAML Reader for large specifications.' },
      browserToolUrl,
    };
  }

  let doc;
  try {
    doc = load(raw, { schema: JSON_SCHEMA });
  } catch (err) {
    return {
      valid: false,
      format: 'yaml',
      error: {
        message: err && err.reason ? String(err.reason) : String(err && err.message ? err.message : 'Invalid YAML syntax'),
        line: err && err.mark && typeof err.mark.line === 'number' ? err.mark.line + 1 : null,
        column: err && err.mark && typeof err.mark.column === 'number' ? err.mark.column + 1 : null,
      },
      browserToolUrl,
    };
  }

  if (doc && typeof doc === 'object' && !Array.isArray(doc) && (doc.openapi || doc.swagger)) {
    const isOpenApi3 = Boolean(doc.openapi);
    const specVersion = String(doc.openapi || doc.swagger);
    const info = doc.info && typeof doc.info === 'object' ? doc.info : {};
    const paths = doc.paths && typeof doc.paths === 'object' ? doc.paths : {};
    const httpMethods = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'];
    const endpoints = [];

    for (const pathKey of Object.keys(paths)) {
      const item = paths[pathKey];
      if (!item || typeof item !== 'object') continue;
      const pathParams = Array.isArray(item.parameters) ? item.parameters : [];
      for (const m of httpMethods) {
        const op = item[m];
        if (!op || typeof op !== 'object') continue;
        const opParams = Array.isArray(op.parameters) ? op.parameters : [];
        const responses = op.responses && typeof op.responses === 'object' ? Object.keys(op.responses) : [];
        endpoints.push({
          method: m.toUpperCase(),
          path: pathKey,
          summary: String(op.summary || op.operationId || '').trim(),
          tags: Array.isArray(op.tags) ? op.tags : [],
          parameterCount: pathParams.length + opParams.length,
          hasRequestBody: Boolean(op.requestBody || opParams.some((p) => p && p.in === 'body')),
          responseCodes: responses,
        });
      }
    }

    const secDefs = isOpenApi3
      ? Object.keys((doc.components && doc.components.securitySchemes) || {})
      : Object.keys(doc.securityDefinitions || {});

    const servers = isOpenApi3
      ? (Array.isArray(doc.servers) ? doc.servers.map((s) => s && s.url).filter(Boolean) : [])
      : [doc.host ? `${(doc.schemes && doc.schemes[0]) || 'https'}://${doc.host}${doc.basePath || ''}` : ''].filter(Boolean);

    const qualityHints = [];
    if (!info.title) qualityHints.push('Missing info.title.');
    if (!info.version) qualityHints.push('Missing info.version.');
    if (!endpoints.length) qualityHints.push('No HTTP endpoints defined under paths.');
    if (endpoints.some((e) => !e.summary)) qualityHints.push('Some endpoints lack a plain-language summary.');
    if (!secDefs.length && !doc.security) qualityHints.push('No authentication / securitySchemes declared.');

    return {
      valid: true,
      format: isOpenApi3 ? 'openapi' : 'swagger',
      specVersion,
      title: String(info.title || 'Untitled API'),
      apiVersion: String(info.version || ''),
      description: String(info.description || '').slice(0, 600),
      servers,
      endpointCount: endpoints.length,
      endpoints: endpoints.slice(0, 120),
      securitySchemes: secDefs,
      qualityHints,
      browserToolUrl,
    };
  }

  const topType = Array.isArray(doc) ? 'array' : (doc === null ? 'null' : typeof doc);
  const topKeys = doc && typeof doc === 'object' && !Array.isArray(doc) ? Object.keys(doc) : [];
  return {
    valid: true,
    format: 'yaml',
    topLevelType: topType,
    keyCount: topKeys.length,
    topLevelKeys: topKeys.slice(0, 60),
    arrayLength: Array.isArray(doc) ? doc.length : null,
    depth: measureDepth(doc),
    browserToolUrl,
  };
}

/* ---------------- Pure-JS XML Parser & XSD Schema Engine ---------------- */

function decodeEntities(str) {
  return String(str).replace(/&(#x[0-9a-fA-F]+|#[0-9]+|lt|gt|amp|apos|quot);/g, (m, code) => {
    if (code === 'lt') return '<';
    if (code === 'gt') return '>';
    if (code === 'amp') return '&';
    if (code === 'apos') return "'";
    if (code === 'quot') return '"';
    if (code.startsWith('#x')) return String.fromCodePoint(parseInt(code.slice(2), 16));
    if (code.startsWith('#')) return String.fromCodePoint(parseInt(code.slice(1), 10));
    return m;
  });
}

function lineColAt(src, idx) {
  let line = 1;
  let col = 1;
  for (let i = 0; i < idx && i < src.length; i++) {
    if (src.charCodeAt(i) === 10) {
      line++;
      col = 1;
    } else {
      col++;
    }
  }
  return { line, col };
}

function splitQName(qname) {
  const ci = qname.indexOf(':');
  if (ci === -1) return { prefix: '', local: qname };
  return { prefix: qname.slice(0, ci), local: qname.slice(ci + 1) };
}

export function parseXmlPure(rawSrc) {
  let src = String(rawSrc || '');
  if (src.charCodeAt(0) === 0xfeff) src = src.slice(1);
  if (!src.trim()) {
    return { ok: false, error: { path: '/', line: 1, message: 'XML input is empty.' } };
  }

  let i = 0;
  const len = src.length;
  const stack = [];
  let root = null;

  function fail(msg, pos = i) {
    const lc = lineColAt(src, pos);
    return { ok: false, error: { path: stack.length ? '/' + stack.map((n) => n.local).join('/') : '/', line: lc.line, col: lc.col, message: msg } };
  }

  function skipWs() {
    while (i < len && /\s/.test(src[i])) i++;
  }

  while (i < len) {
    if (src[i] === '<') {
      if (src.startsWith('<!--', i)) {
        const end = src.indexOf('-->', i + 4);
        if (end === -1) return fail('Unclosed XML comment.');
        i = end + 3;
        continue;
      }
      if (src.startsWith('<![CDATA[', i)) {
        const end = src.indexOf(']]>', i + 9);
        if (end === -1) return fail('Unclosed CDATA section.');
        if (!stack.length) return fail('CDATA outside root element.');
        stack[stack.length - 1].text += src.slice(i + 9, end);
        i = end + 3;
        continue;
      }
      if (src.startsWith('<?', i)) {
        const end = src.indexOf('?>', i + 2);
        if (end === -1) return fail('Unclosed processing instruction.');
        i = end + 2;
        continue;
      }
      if (/^<!(?:DOCTYPE|ENTITY)/i.test(src.slice(i, i + 12))) {
        return fail('DOCTYPE and ENTITY declarations are rejected for security.');
      }
      if (src.startsWith('</', i)) {
        const tagStart = i;
        i += 2;
        const m = /^[A-Za-z_][\w.:-]*/.exec(src.slice(i));
        if (!m) return fail('Invalid closing tag name.', tagStart);
        const closeName = m[0];
        i += closeName.length;
        skipWs();
        if (src[i] !== '>') return fail(`Expected '>' closing tag </${closeName}>.`, tagStart);
        i++;
        if (!stack.length) return fail(`Unexpected closing tag </${closeName}> with no open element.`, tagStart);
        const top = stack.pop();
        if (top.qname !== closeName) {
          return fail(`Mismatched closing tag </${closeName}>; expected </${top.qname}>.`, tagStart);
        }
        continue;
      }

      // Opening tag
      const tagPos = i;
      i++;
      const nameM = /^[A-Za-z_][\w.:-]*/.exec(src.slice(i));
      if (!nameM) return fail('Expected element name after "<".', tagPos);
      const qname = nameM[0];
      i += qname.length;

      const parentNs = stack.length ? stack[stack.length - 1].nsMap : {};
      const nsMap = Object.assign({}, parentNs);
      const rawAttrs = [];
      const seenAttr = new Set();

      while (i < len) {
        const wsBefore = i;
        skipWs();
        if (src.startsWith('/>', i) || src[i] === '>') break;
        if (i === wsBefore) return fail(`Malformed attribute near "${qname}".`, i);
        const aNameM = /^[A-Za-z_][\w.:-]*/.exec(src.slice(i));
        if (!aNameM) return fail(`Invalid attribute name in <${qname}>.`, i);
        const aName = aNameM[0];
        if (seenAttr.has(aName)) return fail(`Duplicate attribute "${aName}" in <${qname}>.`, i);
        seenAttr.add(aName);
        i += aName.length;
        skipWs();
        if (src[i] !== '=') return fail(`Expected '=' after attribute "${aName}".`, i);
        i++;
        skipWs();
        const quote = src[i];
        if (quote !== '"' && quote !== "'") return fail(`Attribute "${aName}" value must be quoted.`, i);
        i++;
        const closeQ = src.indexOf(quote, i);
        if (closeQ === -1) return fail(`Unclosed attribute "${aName}" string.`, i);
        const aVal = decodeEntities(src.slice(i, closeQ));
        i = closeQ + 1;

        if (aName === 'xmlns') {
          nsMap[''] = aVal;
        } else if (aName.startsWith('xmlns:')) {
          nsMap[aName.slice(6)] = aVal;
        } else {
          rawAttrs.push({ qname: aName, value: aVal });
        }
      }

      let selfClose = false;
      if (src.startsWith('/>', i)) {
        selfClose = true;
        i += 2;
      } else if (src[i] === '>') {
        i++;
      } else {
        return fail(`Unclosed start tag <${qname}>.`, tagPos);
      }

      const { prefix, local } = splitQName(qname);
      const nsUri = prefix ? (nsMap[prefix] || '') : (nsMap[''] || '');
      const attrs = {};
      for (const a of rawAttrs) {
        const ap = splitQName(a.qname);
        attrs[ap.local] = a.value;
      }

      const lc = lineColAt(src, tagPos);
      const node = {
        qname,
        local,
        namespaceUri: nsUri,
        nsMap,
        attrs,
        children: [],
        text: '',
        line: lc.line,
      };

      if (!stack.length) {
        if (root) return fail(`Multiple root elements found (<${qname}>).`, tagPos);
        root = node;
      } else {
        stack[stack.length - 1].children.push(node);
      }
      if (!selfClose) stack.push(node);
    } else {
      const nextLt = src.indexOf('<', i);
      const chunk = nextLt === -1 ? src.slice(i) : src.slice(i, nextLt);
      i = nextLt === -1 ? len : nextLt;
      if (!stack.length) {
        if (chunk.trim()) return fail('Unexpected non-whitespace text outside root element.');
      } else {
        if (chunk.includes(']]>')) return fail('Forbidden "]]>" sequence in text content.');
        stack[stack.length - 1].text += decodeEntities(chunk);
      }
    }
  }

  if (stack.length) {
    const unclosed = stack[stack.length - 1];
    return fail(`Unclosed element <${unclosed.qname}> opened at line ${unclosed.line}.`, len - 1);
  }
  if (!root) {
    return fail('No root XML element found.');
  }

  return { ok: true, root };
}

function summarizeTree(node) {
  let count = 0;
  let maxDepth = 0;
  function walk(n, d) {
    count++;
    if (d > maxDepth) maxDepth = d;
    for (const ch of n.children) walk(ch, d + 1);
  }
  walk(node, 1);
  return { elementCount: count, depth: maxDepth };
}

function parseBuiltInType(baseName, value, path, line, errors) {
  const v = String(value || '').trim();
  const short = baseName.includes(':') ? baseName.split(':')[1] : baseName;

  switch (short) {
    case 'boolean':
      if (!['true', 'false', '1', '0'].includes(v)) {
        errors.push({ path, line, message: `Value "${v}" is not a valid xs:boolean (expected true, false, 1, or 0).` });
        return null;
      }
      return v;
    case 'integer':
    case 'int':
    case 'long':
    case 'short':
    case 'byte':
      if (!/^[+-]?\d+$/.test(v)) {
        errors.push({ path, line, message: `Value "${v}" is not a valid xs:${short}.` });
        return null;
      }
      return Number(v);
    case 'positiveInteger':
      if (!/^\+?\d+$/.test(v) || Number(v) <= 0) {
        errors.push({ path, line, message: `Value "${v}" must be a positive integer (> 0).` });
        return null;
      }
      return Number(v);
    case 'nonNegativeInteger':
    case 'unsignedInt':
    case 'unsignedLong':
      if (!/^\+?\d+$/.test(v) || Number(v) < 0) {
        errors.push({ path, line, message: `Value "${v}" must be a non-negative integer (>= 0).` });
        return null;
      }
      return Number(v);
    case 'decimal':
    case 'float':
    case 'double':
      if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v)) {
        errors.push({ path, line, message: `Value "${v}" is not a valid xs:${short} number.` });
        return null;
      }
      return Number(v);
    case 'date': {
      if (!/^\d{4}-\d{2}-\d{2}(?:Z|[+-]\d{2}:\d{2})?$/.test(v)) {
        errors.push({ path, line, message: `Value "${v}" is not a valid xs:date (expected YYYY-MM-DD).` });
        return null;
      }
      const d = new Date(v.slice(0, 10) + 'T00:00:00Z');
      if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v.slice(0, 10)) {
        errors.push({ path, line, message: `Date "${v}" is outside valid calendar bounds.` });
        return null;
      }
      return v;
    }
    case 'dateTime':
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/.test(v)) {
        errors.push({ path, line, message: `Value "${v}" is not a valid xs:dateTime (YYYY-MM-DDThh:mm:ss).` });
        return null;
      }
      return v;
    case 'time':
      if (!/^\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/.test(v)) {
        errors.push({ path, line, message: `Value "${v}" is not a valid xs:time (hh:mm:ss).` });
        return null;
      }
      return v;
    case 'anyURI':
      if (/\s/.test(v)) {
        errors.push({ path, line, message: `Value "${v}" contains whitespace and is not a valid xs:anyURI.` });
        return null;
      }
      return v;
    default:
      return String(value || '');
  }
}

function validateSimpleValue(value, typeRef, xsdIndex, path, line, errors) {
  if (!typeRef) return;
  let local = typeof typeRef === 'string' ? splitQName(typeRef).local : null;

  if (typeof typeRef === 'string' && xsdIndex.simpleTypes[local]) {
    typeRef = xsdIndex.simpleTypes[local];
  } else if (typeof typeRef === 'string') {
    parseBuiltInType(typeRef, value, path, line, errors);
    return;
  }

  if (typeRef && typeof typeRef === 'object' && typeRef.kind === 'simpleType') {
    const rest = typeRef.restriction;
    if (!rest) return;
    const vStr = String(value || '').trim();
    const numericVal = parseBuiltInType(rest.base || 'string', value, path, line, errors);

    if (rest.enums.length && !rest.enums.includes(vStr)) {
      errors.push({ path, line, message: `Value "${vStr}" is not in allowed enumeration [${rest.enums.join(', ')}].` });
    }
    if (rest.length !== null && vStr.length !== rest.length) {
      errors.push({ path, line, message: `Value length (${vStr.length}) must equal ${rest.length}.` });
    }
    if (rest.minLength !== null && vStr.length < rest.minLength) {
      errors.push({ path, line, message: `Value length (${vStr.length}) is below minLength ${rest.minLength}.` });
    }
    if (rest.maxLength !== null && vStr.length > rest.maxLength) {
      errors.push({ path, line, message: `Value length (${vStr.length}) exceeds maxLength ${rest.maxLength}.` });
    }
    if (typeof numericVal === 'number') {
      if (rest.minInclusive !== null && numericVal < rest.minInclusive) {
        errors.push({ path, line, message: `Value ${numericVal} is below minInclusive ${rest.minInclusive}.` });
      }
      if (rest.maxInclusive !== null && numericVal > rest.maxInclusive) {
        errors.push({ path, line, message: `Value ${numericVal} exceeds maxInclusive ${rest.maxInclusive}.` });
      }
      if (rest.minExclusive !== null && numericVal <= rest.minExclusive) {
        errors.push({ path, line, message: `Value ${numericVal} must be > ${rest.minExclusive}.` });
      }
      if (rest.maxExclusive !== null && numericVal >= rest.maxExclusive) {
        errors.push({ path, line, message: `Value ${numericVal} must be < ${rest.maxExclusive}.` });
      }
    }
    if (rest.patterns.length) {
      for (const pat of rest.patterns) {
        if (pat.length > 200) continue;
        try {
          const rx = new RegExp(`^(?:${pat})$`);
          if (!rx.test(vStr)) {
            errors.push({ path, line, message: `Value "${vStr}" does not match pattern "${pat}".` });
          }
        } catch (_) {}
      }
    }
  }
}

function buildXsdIndex(schemaRoot) {
  const index = {
    targetNamespace: schemaRoot.attrs.targetNamespace || '',
    elements: {},
    complexTypes: {},
    simpleTypes: {},
  };

  function parseSimpleTypeNode(node) {
    const restNode = node.children.find((c) => c.local === 'restriction');
    if (!restNode) return { kind: 'simpleType', restriction: null };
    const rest = {
      base: restNode.attrs.base || 'xs:string',
      enums: [],
      patterns: [],
      length: null,
      minLength: null,
      maxLength: null,
      minInclusive: null,
      maxInclusive: null,
      minExclusive: null,
      maxExclusive: null,
    };
    for (const fc of restNode.children) {
      const val = fc.attrs.value;
      if (val === undefined) continue;
      if (fc.local === 'enumeration') rest.enums.push(val);
      else if (fc.local === 'pattern') rest.patterns.push(val);
      else if (fc.local === 'length') rest.length = Number(val);
      else if (fc.local === 'minLength') rest.minLength = Number(val);
      else if (fc.local === 'maxLength') rest.maxLength = Number(val);
      else if (fc.local === 'minInclusive') rest.minInclusive = Number(val);
      else if (fc.local === 'maxInclusive') rest.maxInclusive = Number(val);
      else if (fc.local === 'minExclusive') rest.minExclusive = Number(val);
      else if (fc.local === 'maxExclusive') rest.maxExclusive = Number(val);
    }
    return { kind: 'simpleType', restriction: rest };
  }

  function parseOccurs(node) {
    const min = node.attrs.minOccurs !== undefined ? Math.max(0, parseInt(node.attrs.minOccurs, 10) || 0) : 1;
    let max = 1;
    if (node.attrs.maxOccurs !== undefined) {
      max = node.attrs.maxOccurs === 'unbounded' ? Infinity : Math.max(min, parseInt(node.attrs.maxOccurs, 10) || 1);
    }
    return { min, max };
  }

  function parseComplexTypeNode(node) {
    const ct = { kind: 'complexType', compositor: 'sequence', items: [], attributes: [], simpleExtensionBase: null };

    function collectAttributes(parent) {
      for (const ch of parent.children) {
        if (ch.local === 'attribute' && ch.attrs.name) {
          const inlineSt = ch.children.find((c) => c.local === 'simpleType');
          ct.attributes.push({
            name: ch.attrs.name,
            use: ch.attrs.use || 'optional',
            type: inlineSt ? parseSimpleTypeNode(inlineSt) : (ch.attrs.type || 'xs:string'),
          });
        }
      }
    }

    function collectParticles(container) {
      for (const ch of container.children) {
        if (ch.local === 'element') {
          const occurs = parseOccurs(ch);
          ct.items.push({ kind: 'element', def: parseElementNode(ch), min: occurs.min, max: occurs.max });
        } else if (['sequence', 'all', 'choice'].includes(ch.local)) {
          collectParticles(ch);
        }
      }
    }

    collectAttributes(node);
    for (const ch of node.children) {
      if (['sequence', 'all', 'choice'].includes(ch.local)) {
        ct.compositor = ch.local;
        collectParticles(ch);
      } else if (ch.local === 'simpleContent' || ch.local === 'complexContent') {
        const ext = ch.children.find((c) => c.local === 'extension');
        if (ext) {
          if (ch.local === 'simpleContent') ct.simpleExtensionBase = ext.attrs.base || 'xs:string';
          collectAttributes(ext);
          const seq = ext.children.find((c) => ['sequence', 'all', 'choice'].includes(c.local));
          if (seq) {
            ct.compositor = seq.local;
            collectParticles(seq);
          }
        }
      }
    }
    return ct;
  }

  function parseElementNode(node) {
    const inlineCt = node.children.find((c) => c.local === 'complexType');
    const inlineSt = node.children.find((c) => c.local === 'simpleType');
    return {
      name: node.attrs.name || '',
      ref: node.attrs.ref || '',
      type: node.attrs.type || '',
      inlineComplex: inlineCt ? parseComplexTypeNode(inlineCt) : null,
      inlineSimple: inlineSt ? parseSimpleTypeNode(inlineSt) : null,
    };
  }

  for (const ch of schemaRoot.children) {
    if (ch.local === 'element' && ch.attrs.name) {
      index.elements[ch.attrs.name] = parseElementNode(ch);
    } else if (ch.local === 'complexType' && ch.attrs.name) {
      index.complexTypes[ch.attrs.name] = parseComplexTypeNode(ch);
    } else if (ch.local === 'simpleType' && ch.attrs.name) {
      index.simpleTypes[ch.attrs.name] = parseSimpleTypeNode(ch);
    }
  }
  return index;
}

function validateElementAgainstDef(xmlNode, elDef, xsdIndex, path, errors, warnings) {
  let def = elDef;
  if (def.ref) {
    const refLocal = splitQName(def.ref).local;
    def = xsdIndex.elements[refLocal] || { name: refLocal };
  }

  let ct = def.inlineComplex || null;
  let st = def.inlineSimple || null;
  if (!ct && !st && def.type) {
    const tLocal = splitQName(def.type).local;
    if (xsdIndex.complexTypes[tLocal]) ct = xsdIndex.complexTypes[tLocal];
    else st = def.type;
  }

  if (ct) {
    // Attributes
    for (const aDef of ct.attributes) {
      const val = xmlNode.attrs[aDef.name];
      if (val === undefined) {
        if (aDef.use === 'required') {
          errors.push({ path: `${path}/@${aDef.name}`, line: xmlNode.line, message: `Missing required attribute "@${aDef.name}" on <${xmlNode.local}>.` });
        }
      } else {
        validateSimpleValue(val, aDef.type, xsdIndex, `${path}/@${aDef.name}`, xmlNode.line, errors);
      }
    }

    if (ct.simpleExtensionBase) {
      validateSimpleValue(xmlNode.text, ct.simpleExtensionBase, xsdIndex, path, xmlNode.line, errors);
      return;
    }

    // Child elements
    const counts = {};
    const expectedMap = {};
    for (const item of ct.items) {
      const itemName = item.def.ref ? splitQName(item.def.ref).local : item.def.name;
      expectedMap[itemName] = item;
      counts[itemName] = 0;
    }

    let lastOrderIdx = -1;
    const itemOrder = ct.items.map((it) => (it.def.ref ? splitQName(it.def.ref).local : it.def.name));

    for (const ch of xmlNode.children) {
      const chPath = `${path}/${ch.local}`;
      const matchItem = expectedMap[ch.local];
      if (!matchItem) {
        errors.push({ path: chPath, line: ch.line, message: `Unexpected child element <${ch.local}> inside <${xmlNode.local}>.` });
        continue;
      }
      counts[ch.local] = (counts[ch.local] || 0) + 1;
      if (ct.compositor === 'sequence') {
        const idx = itemOrder.indexOf(ch.local);
        if (idx < lastOrderIdx) {
          errors.push({ path: chPath, line: ch.line, message: `Element <${ch.local}> appears out of xs:sequence order inside <${xmlNode.local}>.` });
        }
        lastOrderIdx = idx;
      }
      validateElementAgainstDef(ch, matchItem.def, xsdIndex, chPath, errors, warnings);
    }

    if (ct.compositor === 'choice') {
      const matched = Object.values(counts).filter((c) => c > 0).length;
      if (matched === 0 && ct.items.some((it) => it.min > 0)) {
        errors.push({
          path,
          line: xmlNode.line,
          message: `Element <${xmlNode.local}> must contain one of [${itemOrder.join(' | ')}].`,
        });
      }
    } else {
      for (const item of ct.items) {
        const name = item.def.ref ? splitQName(item.def.ref).local : item.def.name;
        const cnt = counts[name] || 0;
        if (cnt < item.min) {
          errors.push({
            path: `${path}/${name}`,
            line: xmlNode.line,
            message: `Element <${xmlNode.local}> requires at least ${item.min} <${name}> child element(s); found ${cnt}.`,
          });
        }
        if (cnt > item.max) {
          errors.push({
            path: `${path}/${name}`,
            line: xmlNode.line,
            message: `Element <${xmlNode.local}> allows at most ${item.max} <${name}> child element(s); found ${cnt}.`,
          });
        }
      }
    }
    return;
  }

  if (xmlNode.children.length > 0) {
    errors.push({ path, line: xmlNode.line, message: `Simple-type element <${xmlNode.local}> cannot contain nested elements.` });
    return;
  }
  validateSimpleValue(xmlNode.text, st || 'xs:string', xsdIndex, path, xmlNode.line, errors);
}

export function validateXmlXsd({ xmlText, xsdText = '', lang = 'en' } = {}) {
  const xmlRaw = String(xmlText || '');
  const xsdRaw = String(xsdText || '');
  const cleanLang = ['en', 'de', 'es', 'pt', 'lt'].includes(lang) ? lang : 'en';
  const browserToolUrl = TOOL_URLS.xml[cleanLang];

  if (!xmlRaw.trim()) {
    return {
      valid: false,
      wellFormed: false,
      errors: [{ path: '/', line: 1, message: 'xml_text must not be empty.' }],
      browserToolUrl,
    };
  }
  if (byteLength(xmlRaw) + byteLength(xsdRaw) > MAX_INPUT_BYTES) {
    return {
      valid: false,
      wellFormed: false,
      errors: [{ path: '/', line: 1, message: 'Combined XML + XSD exceeds 64 KB MCP limit. Use the local browser validator for multi-MB files.' }],
      browserToolUrl,
    };
  }

  const parsedXml = parseXmlPure(xmlRaw);
  if (!parsedXml.ok) {
    return {
      valid: false,
      wellFormed: false,
      errorCount: 1,
      errors: [parsedXml.error],
      browserToolUrl,
    };
  }

  const stats = summarizeTree(parsedXml.root);
  if (!xsdRaw.trim()) {
    return {
      valid: true,
      wellFormed: true,
      mode: 'xml_well_formedness_only',
      rootElement: parsedXml.root.local,
      namespaceUri: parsedXml.root.namespaceUri || null,
      elementCount: stats.elementCount,
      depth: stats.depth,
      errorCount: 0,
      errors: [],
      browserToolUrl,
    };
  }

  const parsedXsd = parseXmlPure(xsdRaw);
  if (!parsedXsd.ok) {
    return {
      valid: false,
      wellFormed: true,
      schemaWellFormed: false,
      errorCount: 1,
      errors: [{ path: '/xsd', line: parsedXsd.error.line, message: 'XSD syntax error: ' + parsedXsd.error.message }],
      browserToolUrl,
    };
  }

  const sRoot = parsedXsd.root;
  if (sRoot.local !== 'schema' || (sRoot.namespaceUri && sRoot.namespaceUri !== XSD_NS)) {
    return {
      valid: false,
      wellFormed: true,
      schemaWellFormed: false,
      errorCount: 1,
      errors: [{ path: '/', line: sRoot.line, message: 'XSD root element must be <xs:schema> / <schema> in W3C XMLSchema namespace.' }],
      browserToolUrl,
    };
  }

  const xsdIndex = buildXsdIndex(sRoot);
  const errors = [];
  const warnings = [];

  if (xsdIndex.targetNamespace && parsedXml.root.namespaceUri !== xsdIndex.targetNamespace) {
    errors.push({
      path: '/' + parsedXml.root.local,
      line: parsedXml.root.line,
      message: `Root namespace "${parsedXml.root.namespaceUri || '(none)'}" does not match schema targetNamespace "${xsdIndex.targetNamespace}".`,
    });
  }

  const rootDef = xsdIndex.elements[parsedXml.root.local];
  if (!rootDef) {
    const declaredRoots = Object.keys(xsdIndex.elements);
    errors.push({
      path: '/' + parsedXml.root.local,
      line: parsedXml.root.line,
      message: `No global <xs:element name="${parsedXml.root.local}"> declared in XSD. Declared root elements: [${declaredRoots.join(', ')}].`,
    });
  } else {
    validateElementAgainstDef(parsedXml.root, rootDef, xsdIndex, '/' + parsedXml.root.local, errors, warnings);
  }

  return {
    valid: errors.length === 0,
    wellFormed: true,
    schemaWellFormed: true,
    mode: 'xml_against_xsd',
    rootElement: parsedXml.root.local,
    namespaceUri: parsedXml.root.namespaceUri || null,
    elementCount: stats.elementCount,
    depth: stats.depth,
    errorCount: errors.length,
    errors: errors.slice(0, 50),
    warnings,
    browserToolUrl,
  };
}
