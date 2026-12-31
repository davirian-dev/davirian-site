// Leitura pública do estado do torneio (telão + página pública).
const { chamarStore } = require('./_torneio-store');

const PUBLIC_FIELDS = [
  'chaveamento',
  'chavePix',
  'cupomFutStore',
  'dataHora',
  'divisao',
  'edicao',
  'futStoreUrl',
  'grupoComunidade',
  'inscricaoValor',
  'inscritos',
  'jogo',
  'pedidosMusica',
  'playlistUrl',
  'premiacaoValor',
  'proximasModalidades',
  'regras',
  'servidorOnline',
  'status',
  'statusKey',
  'subtitulo',
  'totalVagas',
  'whatsappNumero',
];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ erro: 'método não permitido' });
  try {
    const r = await chamarStore('GET', '/state');
    if (r.status !== 200 || !r.json || typeof r.json !== 'object') throw new Error('store ' + r.status);
    const estado = {};
    for (const field of PUBLIC_FIELDS) {
      if (Object.hasOwn(r.json, field)) estado[field] = r.json[field];
    }
    // Número salvo sem o 9 (12 dígitos) não recebe comprovante: corrige na leitura pública.
    if (/^55\d{10}$/.test(estado.whatsappNumero || '')) {
      estado.whatsappNumero = estado.whatsappNumero.slice(0, 4) + '9' + estado.whatsappNumero.slice(4);
    }
    // Edição em breve não tem data, Pix nem cupom: não anunciar dia/hora, chave
    // nem cupom antes de abrir (a página diz "sem cupom ativo por enquanto").
    // Zera aqui, na leitura pública do estado, mesmo que a store guarde valor antigo.
    if ((estado.statusKey || '') === 'em-breve') {
      estado.dataHora = 'Em breve · a anunciar';
      estado.chavePix = '';
      estado.cupomFutStore = '';
    }
    return res.status(200).json(estado);
  } catch (e) {
    return res.status(502).json({ erro: 'estado indisponível' });
  }
};
