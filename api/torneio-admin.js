// Admin do torneio: login/setup/ações. Sessão em cookie HttpOnly neste domínio.
const { chamarStore, cookieSessao } = require('./_torneio-store');

function setCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie',
    'torneio_admin=' + value + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'desconhecido';
  const headers = { 'x-client-ip': ip, 'x-session': cookieSessao(req) };
  try {
    if (req.method === 'GET') {
      const op = (req.query && req.query.op) || 'status';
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

    let body = {};
    try {
      body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    } catch {
      return res.status(400).json({ erro: 'JSON inválido' });
    }
    const op = String(body.op || '');

    if (op === 'setup' || op === 'login') {
      const r = await chamarStore('POST', '/auth/' + op,
        { code: body.code, password: body.password }, headers);
      if (r.status === 200 && r.json && r.json.session) {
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
      const r = await chamarStore('POST', '/admin/action',
        { type: body.type, payload: body.payload || {} }, headers);
      return res.status(r.status).json(r.json || { erro: 'indisponível' });
    }
    return res.status(400).json({ erro: 'op inválida' });
  } catch (e) {
    return res.status(502).json({ erro: 'admin indisponível no momento' });
  }
};
