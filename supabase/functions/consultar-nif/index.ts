const PORTAL_ORIGIN = 'https://portaldocontribuinte.minfin.gov.ao';
const PORTAL_PAGE = `${PORTAL_ORIGIN}/consultar-nif-do-contribuinte`;
const PORTAL_ACTION = `${PORTAL_ORIGIN}/consultar-headNifId-do-contribuinte`;
const PULSO_ORIGIN = 'https://pulsoao.online';
const portalHttpClient = Deno.createHttpClient({
  unsafelyIgnoreCertificateErrors: ['portaldocontribuinte.minfin.gov.ao'],
});

function response(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store, max-age=0',
      'access-control-allow-origin': PULSO_ORIGIN,
      'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'POST, OPTIONS',
      'vary': 'Origin',
    },
  });
}

function htmlText(value: string): string {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractViewState(html: string): string {
  const match = html.match(/name=["']javax\.faces\.ViewState["'][^>]*value=["']([^"']+)["']/i)
    || html.match(/value=["']([^"']+)["'][^>]*name=["']javax\.faces\.ViewState["']/i);
  return match?.[1] || '';
}

function extractCookie(headers: Headers): string {
  const raw = headers.get('set-cookie') || '';
  return raw.split(/,(?=[^;]+=)/).map((item) => item.split(';', 1)[0].trim()).filter(Boolean).join('; ');
}

function extractName(html: string): string | null {
  const panel = html.match(/<[^>]+id=["']showpanelNIF(?:_content)?["'][^>]*>([\s\S]*?)<\/[^>]+>/i)?.[1] || '';
  if (!panel.trim()) return null;
  const text = htmlText(panel);
  if (!text || /não encontrado|inexistente|inválido|nenhum resultado|erro/i.test(text)) return null;
  const match = text.match(/\bNome(?:\s+do\s+Contribuinte|\s+completo)?\s*:?\s*([A-ZÀ-Ý][^]{2,119}?)(?=\s+(?:NIF|Número|Morada|Estado|Data|Tipo|Situação)\b|$)/i);
  const name = match?.[1]?.trim().replace(/\s+/g, ' ');
  if (!name || name.length < 3 || name.length > 120) return null;
  return name;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return response(204, {});
  if (request.method !== 'POST') return response(405, { status: 'error' });
  if (request.headers.get('origin') && request.headers.get('origin') !== PULSO_ORIGIN) {
    return response(403, { status: 'error' });
  }

  let body: unknown;
  try { body = await request.json(); } catch { return response(400, { status: 'error' }); }
  const bi = typeof body === 'object' && body !== null ? String((body as Record<string, unknown>).bi || '') : '';
  const normalized = bi.trim().toUpperCase().replace(/[\s.\-/]/g, '');
  if (!/^\d{9}[A-Z]{2}\d{3}$/.test(normalized)) return response(400, { status: 'invalid' });

  try {
    const initial = await fetch(PORTAL_PAGE, {
      headers: { 'user-agent': 'PULSO-NIF-Consulta/1.0', accept: 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(15000),
      client: portalHttpClient,
    });
    if (!initial.ok) return response(200, { status: 'unavailable' });
    const initialHtml = await initial.text();
    const viewState = extractViewState(initialHtml);
    if (!viewState) return response(200, { status: 'unavailable' });

    const form = new URLSearchParams();
    form.set('j_id_2x:txtNIFNumber', normalized);
    form.set('j_id_2x:j_id_34', 'Pesquisar');
    form.set('j_id_2x_SUBMIT', '1');
    form.set('javax.faces.ViewState', viewState);
    const cookie = extractCookie(initial.headers);
    const result = await fetch(PORTAL_ACTION, {
      method: 'POST',
      headers: {
        'user-agent': 'PULSO-NIF-Consulta/1.0',
        accept: 'text/html,application/xhtml+xml',
        'content-type': 'application/x-www-form-urlencoded',
        referer: PORTAL_PAGE,
        ...(cookie ? { cookie } : {}),
      },
      body: form,
      signal: AbortSignal.timeout(15000),
      client: portalHttpClient,
    });
    if (!result.ok) return response(200, { status: 'unavailable' });
    const name = extractName(await result.text());
    return response(200, name ? { status: 'found', name } : { status: 'not_found' });
  } catch {
    return response(200, { status: 'unavailable' });
  }
});
