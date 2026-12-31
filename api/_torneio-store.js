// Ponte Vercel -> futgamer-torneio-store (VPS). Segredo e CA só em env da Vercel.
const https = require('node:https');

function chamarStore(method, path, body, extraHeaders) {
  return new Promise((resolve, reject) => {
    const base = process.env.TORNEIO_STORE_URL || '';
    const secret = process.env.TORNEIO_STORE_SECRET || '';
    const caB64 = process.env.TORNEIO_STORE_CA_B64 || '';
    if (!base || !secret) return reject(new Error('store não configurado'));
    const url = new URL(path, base);
    if (url.protocol !== 'https:') return reject(new Error('protocolo inválido'));
    const data = body ? JSON.stringify(body) : null;
    const MAX_BYTES = 1024 * 1024;
    const req = https.request({
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname,
      method,
      ca: caB64 ? Buffer.from(caB64, 'base64').toString('utf8') : undefined,
      rejectUnauthorized: true,
      timeout: 8000,
      headers: {
        Authorization: 'Bearer ' + secret,
        'Content-Type': 'application/json',
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        ...(extraHeaders || {}),
      },
    }, (res) => {
      const chunks = [];
      let total = 0;
      let aborted = false;
      res.on('data', (c) => {
        total += c.length;
        if (total > MAX_BYTES) {
          aborted = true;
          res.destroy();
          reject(new Error('resposta excedeu limite'));
          return;
        }
        chunks.push(c);
      });
      res.on('end', () => {
        if (aborted) return;
        let json = null;
        try { json = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch {}
        resolve({ status: res.statusCode, json });
      });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function cookieSessao(req) {
  const raw = req.headers.cookie || '';
  const m = raw.match(/(?:^|;\s*)torneio_admin=([a-f0-9]{64})/);
  return m ? m[1] : '';
}

module.exports = { chamarStore, cookieSessao };
