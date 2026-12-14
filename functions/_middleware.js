const EXACT_BLOCKED_PATHS = new Set([
  '/database.yml',
  '/.ds_store',
  '/backup.sql',
  '/aws-credentials',
  '/ssh-config.json',
  '/wlwmanifest.xml',
]);

function isScannerProbe(pathname) {
  const lower = pathname.toLowerCase();
  if (lower.endsWith('.php')) return true;
  if (
    lower.startsWith('/wp-') ||
    lower.startsWith('/.git') ||
    lower.startsWith('/.hg') ||
    lower.startsWith('/.kube')
  ) {
    return true;
  }
  if (
    lower.includes('/.env') ||
    lower.includes('/wp-includes/') ||
    lower.includes('/wp-content/')
  ) {
    return true;
  }
  return EXACT_BLOCKED_PATHS.has(lower);
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  if (url.protocol === 'http:' && url.hostname === 'carloslucas.de') {
    const httpsUrl = new URL(request.url);
    httpsUrl.protocol = 'https:';
    return new Response(null, {
      status: 301,
      headers: {
        Location: httpsUrl.toString(),
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  if (isScannerProbe(url.pathname)) {
    return new Response('Forbidden', {
      status: 403,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const response = await context.next();
  const headers = new Headers(response.headers);

  if (url.hostname.endsWith('.pages.dev')) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  if (!headers.has('X-Content-Type-Options')) {
    headers.set('X-Content-Type-Options', 'nosniff');
  }

  if (!headers.has('Referrer-Policy')) {
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  }

  if (url.protocol === 'https:' && url.hostname === 'carloslucas.de') {
    headers.set('Strict-Transport-Security', 'max-age=15552000');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
