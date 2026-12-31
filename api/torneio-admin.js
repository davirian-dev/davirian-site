// Admin do torneio: login/setup/ações. Sessão em cookie HttpOnly neste domínio.
const { chamarStore, cookieSessao } = require('./_torneio-store');

const ALLOWED_ORIGINS = new Set([
  'https://davirian.live',
  'https://www.davirian.live',
  'http://localhost:3000',
  'http://localhost:5173',
]);
const SESSION_RE = /^[a-f0-9]{64}$/;

function setCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie',
    'torneio_admin=' + value + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge);
}

function clientIp(req) {
  const realIp = String(req.headers['x-real-ip'] || '').trim();
  if (realIp) return realIp;
  return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'desconhecido';
}

function csrfOk(req) {
  const secFetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
  if (secFetchSite === 'cross-site') return false;
  const origin = String(req.headers.origin || '').trim();
  if (origin && !ALLOWED_ORIGINS.has(origin)) return false;
  return true;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const headers = { 'x-client-ip': clientIp(req), 'x-session': cookieSessao(req) };
  try {
    if (req.method === 'GET') {
      const op = String((req.query && req.query.op) || 'status');
      if (op === 'status') {
        const r = await chamarStore('GET', '/auth/status', null, headers);
        return res.status(r.status).json(r.json || { erro: 'indisponível' });
      }
      if (op === 'state') {
        const r = await chamarStore('GET', '/admin/state', null, headers);
        return res.status(r.status).json(r.json || { erro: 'indisponível' });
      }
      return res.status(400).json({ erro: 'op inválida' });
    }
    if (req.method !== 'POST') return res.status(405).json({ erro: 'método não permitido' });
    if (!csrfOk(req)) return res.status(403).json({ erro: 'origem não permitida' });

    let body = {};
    try {
      body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    } catch {
      return res.status(400).json({ erro: 'JSON inválido' });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ erro: 'payload inválido' });
    }
    const op = typeof body.op === 'string' ? body.op : '';

    if (op === 'setup' || op === 'login') {
      const code = typeof body.code === 'string' ? body.code : '';
      const password = typeof body.password === 'string' ? body.password : '';
      if (code.length > 128 || password.length < 1 || password.length > 256) {
        return res.status(400).json({ erro: 'credenciais inválidas' });
      }
      if (op === 'setup' && !code.trim()) {
        return res.status(400).json({ erro: 'código obrigatório' });
      }
      const r = await chamarStore('POST', '/auth/' + op,
        { code, password }, headers);
      if (r.status === 200 && r.json && typeof r.json.session === 'string') {
        if (!SESSION_RE.test(r.json.session)) {
          return res.status(502).json({ erro: 'sessão inválida' });
        }
        setCookie(res, r.json.session, 12 * 3600);
        return res.status(200).json({ ok: true });
      }
      return res.status(r.status).json(r.json || { erro: 'indisponível' });
    }
    if (op === 'logout') {
      await chamarStore('POST', '/auth/logout', {}, headers).catch(() => {});
      setCookie(res, '', 0);
      return res.status(200).json({ ok: true });
    }
    if (op === 'action') {
      const actionType = typeof body.type === 'string' ? body.type.trim() : '';
      if (!actionType || actionType.length > 64 || !/^[a-zA-Z0-9_-]+$/.test(actionType)) {
        return res.status(400).json({ erro: 'ação inválida' });
      }
      const payload = body.payload && typeof body.payload === 'object' && !Array.isArray(body.payload)
        ? body.payload
        : {};
      const r = await chamarStore('POST', '/admin/action',
        { type: actionType, payload }, headers);
      return res.status(r.status).json(r.json || { erro: 'indisponível' });
    }
    return res.status(400).json({ erro: 'op inválida' });
  } catch (e) {
    return res.status(502).json({ erro: 'admin indisponível no momento' });
  }
};
