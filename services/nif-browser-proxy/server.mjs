import http from 'node:http';
import { chromium } from 'playwright';

const PORT = Number(process.env.PORT || 8787);
const ALLOWED_ORIGIN = 'https://pulsoao.online';
const PORTAL_URL = 'https://portaldocontribuinte.minfin.gov.ao/consultar-nif-do-contribuinte';
const BI_PATTERN = /^\d{9}[A-Z]{2}\d{3}$/;

let browserPromise;
function getBrowser() {
  browserPromise ||= chromium.launch({
    headless: true,
    ignoreHTTPSErrors: true,
    args: ['--no-sandbox'],
  });
  return browserPromise;
}

function send(res, status, body, origin) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store, max-age=0');
  res.setHeader('access-control-allow-origin', origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : 'null');
  res.setHeader('access-control-allow-methods', 'POST, OPTIONS');
  res.setHeader('access-control-allow-headers', 'content-type');
  res.end(JSON.stringify(body));
}

function normalizeBi(value) {
  return String(value || '').trim().toUpperCase().replace(/[\s.\-/]/g, '');
}

function extractName(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean || /não encontrado|inexistente|inválido|nenhum resultado|erro/i.test(clean)) return null;
  const match = clean.match(/\bNome(?:\s+do\s+Contribuinte|\s+completo)?\s*:?\s*([A-ZÀ-Ý][^]{2,119}?)(?=\s+(?:NIF|Número|Morada|Estado|Data|Tipo|Situação)\b|$)/i);
  const name = match?.[1]?.trim().replace(/\s+/g, ' ');
  return name && name.length >= 3 && name.length <= 120 ? name : null;
}

async function readBody(req) {
  let data = '';
  for await (const chunk of req) {
    data += chunk;
    if (data.length > 4096) throw new Error('payload_too_large');
  }
  return JSON.parse(data || '{}');
}

async function consult(bi) {
  const browser = await getBrowser();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  try {
    await page.goto(PORTAL_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('#j_id_2x\\:txtNIFNumber').fill(bi);
    await page.locator('#j_id_2x\\:j_id_34').click();
    const panel = page.locator('#showpanelNIF');
    await panel.waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForFunction(() => {
      const element = document.querySelector('#showpanelNIF');
      return Boolean(element && element.textContent?.trim());
    }, null, { timeout: 15000 }).catch(() => {});
    return extractName(await panel.innerText().catch(() => ''));
  } finally {
    await context.close();
  }
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  if (req.method === 'OPTIONS') return send(res, 204, {}, origin);
  if (req.url !== '/consultar-nif' || req.method !== 'POST') return send(res, 404, { status: 'error' }, origin);
  if (origin && origin !== ALLOWED_ORIGIN) return send(res, 403, { status: 'error' }, origin);
  try {
    const body = await readBody(req);
    const bi = normalizeBi(body.bi);
    if (!BI_PATTERN.test(bi)) return send(res, 400, { status: 'invalid' }, origin);
    const name = await consult(bi);
    return send(res, 200, name ? { status: 'found', name } : { status: 'not_found' }, origin);
  } catch {
    return send(res, 200, { status: 'unavailable' }, origin);
  }
});

server.listen(PORT, '0.0.0.0');
