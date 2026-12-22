/* Cartão FutGamer — gerador PNG no cliente.
   Só desenha o que a pessoa digita: nenhum ranking, patente ou número inventado. */
(function () {
  'use strict';

  var TIPOS = {
    ficha: {
      selo: 'FICHA DO JOGADOR',
      emoji: '🪪',
      lNome: 'Teu nome ou apelido *',
      lJogo: 'Jogo ou time',
      lDestaque: 'Posição / estilo',
      pDestaque: 'Ex.: Meia · freestyle',
      lDetalhe: 'Detalhe (opcional)',
      pDetalhe: 'Ex.: Salvador/BA · procura X1',
      hint: 'Ficha pra se apresentar no grupo: quem tu é, o que joga e onde te acham pra X1 ou pelada.'
    },
    campeao: {
      selo: 'CAMPEÃO DA SEMANA',
      emoji: '🏆',
      lNome: 'Nome do campeão *',
      lJogo: 'Jogo ou time',
      lDestaque: 'Título que rolou',
      pDestaque: 'Ex.: Campeão do X1 da resenha',
      lDetalhe: 'Placar / detalhe (opcional)',
      pDetalhe: 'Ex.: Final 3 × 1 · fez 3, pediu o som 🎵',
      hint: 'Pra quem ganhou de verdade na semana — no X1, na pelada ou no jogo. Título e placar são os que tu digitar.'
    },
    resultado: {
      selo: 'RESULTADO',
      emoji: '⚽',
      lNome: 'Teu nome ou time *',
      lJogo: 'Jogo ou competição',
      lDestaque: 'Placar',
      pDestaque: 'Ex.: 3 × 1',
      lDetalhe: 'Adversário / detalhe (opcional)',
      pDetalhe: 'Ex.: contra o time do bairro · society',
      hint: 'Resultado da partida que acabou de rolar, do jeito que foi. Sem placar inventado: o grupo viu o jogo. 😉'
    }
  };

  var KEY = 'futgamer_cartao_v1';
  var estado = { tipo: 'ficha', nome: '', jogo: '', destaque: '', detalhe: '' };
  try {
    var salvo = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (salvo && TIPOS[salvo.tipo]) estado = salvo;
  } catch (e) { /* sem storage, segue vazio */ }

  var els = {};
  ['f-nome', 'f-jogo', 'f-destaque', 'f-detalhe', 'l-nome', 'l-jogo', 'l-destaque',
   'l-detalhe', 'hint-tipo', 'aviso', 'cartao', 'btn-share', 'btn-wa', 'btn-download']
    .forEach(function (id) { els[id] = document.getElementById(id); });

  function salvar() {
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch (e) { /* ok */ }
  }

  function aplicarTipo() {
    var t = TIPOS[estado.tipo];
    document.querySelectorAll('.tipo').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.tipo === estado.tipo));
    });
    els['l-nome'].textContent = t.lNome;
    els['l-jogo'].textContent = t.lJogo;
    els['l-destaque'].textContent = t.lDestaque;
    els['f-destaque'].placeholder = t.pDestaque;
    els['l-detalhe'].textContent = t.lDetalhe;
    els['f-detalhe'].placeholder = t.pDetalhe;
    els['hint-tipo'].textContent = t.hint;
  }

  function lerCampos() {
    estado.nome = els['f-nome'].value.trim();
    estado.jogo = els['f-jogo'].value.trim();
    estado.destaque = els['f-destaque'].value.trim();
    estado.detalhe = els['f-detalhe'].value.trim();
  }

  /* ---------- desenho do cartão (1080×1350) ---------- */
  function fonte(peso, px) { return peso + ' ' + px + 'px Inter, system-ui, Arial, sans-serif'; }

  function quebrar(ctx, texto, maxLargura, maxLinhas) {
    var palavras = texto.split(/\s+/).filter(Boolean);
    var linhas = [], atual = '';
    palavras.forEach(function (p) {
      var teste = atual ? atual + ' ' + p : p;
      if (ctx.measureText(teste).width <= maxLargura || !atual) atual = teste;
      else { linhas.push(atual); atual = p; }
    });
    if (atual) linhas.push(atual);
    if (linhas.length > maxLinhas) {
      linhas = linhas.slice(0, maxLinhas);
      var ultima = linhas[maxLinhas - 1];
      while (ultima && ctx.measureText(ultima + '…').width > maxLargura) ultima = ultima.slice(0, -1);
      linhas[maxLinhas - 1] = ultima + '…';
    }
    return linhas;
  }

  function desenhar() {
    var cv = els['cartao'], ctx = cv.getContext('2d');
    var W = cv.width, H = cv.height, t = TIPOS[estado.tipo];
    var nome = estado.nome || 'Teu nome aqui';
    var jogo = estado.jogo || 'Jogo ou time';
    var destaque = estado.destaque || t.pDestaque.replace(/^Ex\.:\s*/, '');
    var detalhe = estado.detalhe;

    var grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#0d2b1a'); grad.addColorStop(0.5, '#0b1e38'); grad.addColorStop(1, '#071426');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

    /* motivo campo/controle: círculos e linhas discretas */
    ctx.strokeStyle = 'rgba(34,224,122,.20)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W - 130, 250, 210, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(W - 130, 250, 8, 0, Math.PI * 2); ctx.fillStyle = 'rgba(34,224,122,.5)'; ctx.fill();
    ctx.strokeStyle = 'rgba(56,189,248,.16)';
    ctx.beginPath(); ctx.arc(90, H - 300, 260, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, H - 300); ctx.lineTo(W, H - 300); ctx.stroke();

    /* moldura */
    ctx.strokeStyle = 'rgba(34,224,122,.55)'; ctx.lineWidth = 5;
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(36, 36, W - 72, H - 72, 44); ctx.stroke(); }

    var x = 96, larg = W - 192;
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#22e07a'; ctx.font = fonte(900, 40);
    ctx.fillText('FUTGAMER · DAVIRIAN.LIVE', x, 150);

    /* selo do tipo */
    ctx.font = fonte(900, 44);
    var seloTxt = t.emoji + '  ' + t.selo;
    var seloLarg = Math.min(ctx.measureText(seloTxt).width + 64, larg);
    ctx.fillStyle = 'rgba(34,224,122,.16)';
    ctx.strokeStyle = 'rgba(34,224,122,.6)'; ctx.lineWidth = 3;
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, 196, seloLarg, 88, 44); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#b9ffd8';
    ctx.fillText(seloTxt, x + 32, 254, larg - 64);

    /* nome grande, encolhe pra caber */
    var tam = 118;
    ctx.font = fonte(900, tam);
    while (tam > 52 && quebrar(ctx, nome, larg, 99).length > 2) {
      tam -= 8; ctx.font = fonte(900, tam);
    }
    var linhasNome = quebrar(ctx, nome, larg, 2);
    ctx.fillStyle = estado.nome ? '#f2f7ff' : 'rgba(242,247,255,.45)';
    var y = 470;
    linhasNome.forEach(function (l) { ctx.fillText(l, x, y); y += tam * 1.08; });

    ctx.fillStyle = '#38bdf8'; ctx.font = fonte(800, 52);
    quebrar(ctx, jogo, larg, 2).forEach(function (l) { ctx.fillText(l, x, y + 26); y += 64; });

    /* destaque */
    y += 70;
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 3;
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y - 74, larg, 210, 30); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#a9bed8'; ctx.font = fonte(800, 34);
    ctx.fillText(t.lDestaque.replace(/\s*\(opcional\)/, '').toUpperCase(), x + 40, y - 18);
    ctx.fillStyle = estado.destaque ? '#ffb02e' : 'rgba(255,176,46,.45)';
    var tamD = 72; ctx.font = fonte(900, tamD);
    while (tamD > 40 && ctx.measureText(destaque).width > larg - 80) { tamD -= 6; ctx.font = fonte(900, tamD); }
    ctx.fillText(destaque, x + 40, y + 78, larg - 80);

    if (detalhe) {
      ctx.fillStyle = '#a9bed8'; ctx.font = fonte(600, 44);
      quebrar(ctx, detalhe, larg, 2).forEach(function (l, i) { ctx.fillText(l, x, y + 230 + i * 58); });
    }

    /* rodapé */
    var hoje = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    ctx.fillStyle = '#a9bed8'; ctx.font = fonte(700, 38);
    ctx.fillText(hoje + ' · Salvador & online', x, H - 168);
    ctx.fillStyle = '#22e07a'; ctx.font = fonte(900, 46);
    ctx.fillText('davirian.live/cartao', x, H - 104);
  }

  function atualizar() { lerCampos(); salvar(); desenhar(); }

  /* ---------- compartilhar ---------- */
  function aviso(msg) {
    els['aviso'].textContent = msg;
    els['aviso'].classList.toggle('on', !!msg);
  }

  function validar() {
    lerCampos();
    if (!estado.nome) {
      els['f-nome'].classList.add('erro');
      aviso('Coloca teu nome ou apelido primeiro — é ele que vai grandão no cartão.');
      els['f-nome'].focus();
      return false;
    }
    els['f-nome'].classList.remove('erro');
    aviso('');
    return true;
  }

  function nomeArquivo() {
    var base = (estado.nome || 'futgamer').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return 'cartao-futgamer-' + (base || 'jogador') + '.png';
  }

  function baixar() {
    if (!validar()) return;
    desenhar();
    var a = document.createElement('a');
    a.download = nomeArquivo();
    a.href = els['cartao'].toDataURL('image/png');
    a.click();
  }

  function textoWhats() {
    var t = TIPOS[estado.tipo];
    var linhas = [t.emoji + ' *' + t.selo + ' — FutGamer*', '', '*' + estado.nome + '*'];
    if (estado.jogo) linhas.push(estado.jogo);
    if (estado.destaque) linhas.push(t.lDestaque.replace(/\s*\(opcional\)/, '') + ': *' + estado.destaque + '*');
    if (estado.detalhe) linhas.push(estado.detalhe);
    linhas.push('', '🎴 Monta o teu: https://davirian.live/cartao/');
    return linhas.join('\n');
  }

  els['btn-download'].addEventListener('click', baixar);

  els['btn-wa'].addEventListener('click', function () {
    if (!validar()) return;
    window.open('https://wa.me/?text=' + encodeURIComponent(textoWhats()), '_blank', 'noopener');
  });

  els['btn-share'].addEventListener('click', function () {
    if (!validar()) return;
    desenhar();
    els['cartao'].toBlob(function (blob) {
      if (!blob) { baixar(); return; }
      var arquivo = new File([blob], nomeArquivo(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
        navigator.share({ files: [arquivo], text: textoWhats() }).catch(function () { /* cancelou, ok */ });
      } else {
        baixar();
        aviso('Este aparelho não compartilha imagem direto da página: baixei o PNG — agora é só anexar no WhatsApp, ou usar o botão “Texto pro WhatsApp”.');
      }
    }, 'image/png');
  });

  /* ---------- ligação dos campos ---------- */
  document.querySelectorAll('.tipo').forEach(function (b) {
    b.addEventListener('click', function () {
      estado.tipo = b.dataset.tipo;
      aplicarTipo(); atualizar();
    });
  });
  ['f-nome', 'f-jogo', 'f-destaque', 'f-detalhe'].forEach(function (id) {
    els[id].addEventListener('input', atualizar);
  });

  els['f-nome'].value = estado.nome || '';
  els['f-jogo'].value = estado.jogo || '';
  els['f-destaque'].value = estado.destaque || '';
  els['f-detalhe'].value = estado.detalhe || '';
  aplicarTipo();
  desenhar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenhar);
})();
