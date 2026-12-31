(function () {
  'use strict';

  var DATA_URL = '/api/torneio';
  var FALLBACK_URL = '/data/torneio-atual.json';
  var state = {
    pix: '',
    whatsapp: '5571996815876',
    edicao: 'Edição #1',
    jogo: 'PES 2014 / PPSSPP Online',
    cupom: ''
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function setText(id, value) {
    var node = document.getElementById(id);
    if (node && value !== undefined && value !== null) {
      node.textContent = String(value);
    }
  }

  function copyWithFeedback(button, textToCopy, defaultLabel) {
    if (!button) return;
    var showFeedback = function (label) {
      button.textContent = label;
      setTimeout(function () {
        button.textContent = defaultLabel;
      }, 1800);
    };
    var fallbackCopy = function () {
      var temp = document.createElement('textarea');
      temp.value = textToCopy;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      var copied = false;
      try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
      document.body.removeChild(temp);
      showFeedback(copied ? 'Copiado!' : 'Falha ao copiar');
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy)
        .then(function () { showFeedback('Copiado!'); })
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  var somJogadores = {};
  function nomeComSelo(nome, gols) {
    var span = el('span', '', nome || 'A definir');
    if ((nome && somJogadores[String(nome).toLowerCase()]) || Number(gols) >= 3) {
      var selo = el('span', '', ' 🎵');
      selo.title = 'Fez 3, pediu o som';
      span.appendChild(selo);
    }
    return span;
  }

  function renderMatch(match) {
    var box = el('div', 'match');
    var row1 = el('div', 'match-row');
    row1.appendChild(nomeComSelo(match.p1, match.g1));
    row1.appendChild(el('span', 'match-score', match.g1 !== undefined ? match.g1 : '-'));

    var row2 = el('div', 'match-row');
    row2.appendChild(nomeComSelo(match.p2, match.g2));
    row2.appendChild(el('span', 'match-score', match.g2 !== undefined ? match.g2 : '-'));

    box.appendChild(row1);
    box.appendChild(row2);
    return box;
  }

  function renderSlots(inscritos, totalVagas, abertas) {
    var grid = document.getElementById('slots-grid');
    if (!grid) return;
    grid.innerHTML = '';

    for (var i = 0; i < totalVagas; i++) {
      var player = inscritos[i];
      var card = el('div', player ? 'slot filled' : 'slot');
      card.appendChild(el('span', 'slot-num', String(i + 1)));

      var info = el('div');
      if (player) {
        info.appendChild(el('div', 'slot-name', player.nick || player.nome || 'Confirmado'));
        info.appendChild(el('div', 'slot-meta', player.plataforma || 'Confirmado'));
      } else {
        info.appendChild(el('div', 'slot-name', 'Vaga disponível'));
        info.appendChild(el('div', 'slot-meta', abertas ? 'Garanta no Pix acima' : 'Inscrições em breve'));
      }
      card.appendChild(info);
      grid.appendChild(card);
    }

    var preenchidas = Math.min(inscritos.length, totalVagas);
    setText('t-vagas-label', preenchidas + ' / ' + totalVagas);
    var bar = document.getElementById('t-vagas-bar');
    if (bar && totalVagas > 0) {
      bar.style.width = Math.round((preenchidas / totalVagas) * 100) + '%';
    }
  }


  function renderSom(data) {
    var pedidos = (Array.isArray(data.pedidosMusica) ? data.pedidosMusica.slice() : [])
      .sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); });
    somJogadores = {};
    pedidos.forEach(function (pd) {
      if (pd.jogador) somJogadores[String(pd.jogador).toLowerCase()] = 1;
    });
    var lista = document.getElementById('som-lista');
    if (lista) {
      lista.innerHTML = '';
      if (!pedidos.length) {
        lista.appendChild(el('div', 'som-vazio',
          'Ainda ninguém pediu o som nesta edição. O primeiro hat-trick estreia o quadro — no telão, aqui e no Jornal FutGamer. 🎵'));
      } else {
        var grid = el('div', 'som-grid');
        pedidos.forEach(function (pd) {
          var card = el('div', 'som-card');
          card.appendChild(el('div', 'quem', (pd.tipo === 'campeao' ? '🏆 ' : '🎵 ') + pd.jogador
            + (pd.placar ? ' · ' + pd.placar : '') + (pd.partida ? ' · ' + pd.partida : '')));
          card.appendChild(el('div', 'mus', pd.musica + (pd.artista ? ' — ' + pd.artista : '')));
          if (pd.dedicatoria) card.appendChild(el('div', 'ded', '“' + pd.dedicatoria + '”'));
          if (pd.link && /^https:\/\//i.test(pd.link)) {
            var a = el('a', '', 'Ouvir no link oficial ↗');
            a.href = pd.link; a.target = '_blank'; a.rel = 'noopener';
            var wrap = el('div', 'ded'); wrap.appendChild(a); card.appendChild(wrap);
          }
          grid.appendChild(card);
        });
        lista.appendChild(grid);
      }
    }
    var play = document.getElementById('som-playlist');
    if (play) {
      play.innerHTML = '';
      if (data.playlistUrl && /^https:\/\//i.test(data.playlistUrl)) {
        play.appendChild(document.createTextNode('🎧 '));
        var pa = el('a', '', 'Playlist da edição — ouve os pedidos ↗');
        pa.href = data.playlistUrl; pa.target = '_blank'; pa.rel = 'noopener';
        play.appendChild(pa);
      } else {
        play.textContent = '🎧 Playlist da edição em breve.';
      }
    }
  }

  function renderTorneio(data) {
    renderSom(data);
    var emBreve = (data.statusKey || '') === 'em-breve';
    if (emBreve) { data.dataHora = 'Em breve · a anunciar'; data.chavePix = ''; data.cupomFutStore = ''; }
    state.pix = emBreve ? '' : (data.chavePix || state.pix);
    state.whatsapp = data.whatsappNumero || state.whatsapp;
      if (/^55\d{10}$/.test(state.whatsapp)) state.whatsapp = state.whatsapp.slice(0, 4) + '9' + state.whatsapp.slice(4);
    state.edicao = data.edicao || state.edicao;
    state.jogo = data.jogo || state.jogo;
    state.cupom = emBreve ? '' : (data.cupomFutStore || state.cupom);

    setText('t-status', data.status);
    setText('t-edicao', data.edicao);
    setText('t-subtitulo', data.subtitulo);
    setText('t-jogo', data.jogo);
    setText('t-data', data.dataHora);
    setText('t-inscricao', data.inscricaoValor ? data.inscricaoValor + (emBreve ? ' quando abrir' : '') : data.inscricaoValor);
    setText('t-premio', data.premiacaoValor ? data.premiacaoValor + (emBreve ? ' quando abrir' : '') : data.premiacaoValor);
    var abertas = /aberta/i.test(data.status || '') && !!state.pix;
    var aoVivo = data.statusKey === 'ao-vivo';
    var encerrado = data.statusKey === 'encerrado';
    setText('t-panel-title', abertas ? 'Garanta sua vaga'
      : aoVivo ? 'Torneio ao vivo'
      : encerrado ? 'Edição encerrada' : 'Inscrições em breve');
    setText('t-divisao', abertas
      ? (data.divisao || '') + '. Vaga confirmada após envio do comprovante.'
      : aoVivo ? 'A chave está rolando. Acompanha os placares aqui e no telão.'
      : encerrado ? 'Obrigado a quem jogou. A próxima edição abre em breve.'
      : 'Estamos testando o X1 online antes de abrir. Não envie Pix ainda — as vagas abrem depois do teste.');
    setText('vagas-sub', abertas
      ? 'Assim que seu comprovante é confirmado no WhatsApp, seu nick entra na lista e no sorteio da chave.'
      : aoVivo || encerrado ? 'Lista oficial dos jogadores desta edição.'
      : 'As inscrições abrem depois do teste do X1 online. Nenhuma vaga está sendo vendida ainda.');
    var pixBox = document.getElementById('pix-box');
    if (pixBox) pixBox.style.display = abertas ? '' : 'none';
    var formInscricao = document.getElementById('form-inscricao');
    if (formInscricao) formInscricao.style.display = abertas ? '' : 'none';
    setText('t-pix', state.pix || '—');
    setText('t-cupom', state.cupom);

    var futLink = document.getElementById('link-futstore');
    if (futLink && data.futStoreUrl) futLink.href = data.futStoreUrl;
    var comLink = document.getElementById('link-comunidade');
    if (comLink && data.grupoComunidade) comLink.href = data.grupoComunidade;

    var inscritos = Array.isArray(data.inscritos) ? data.inscritos : [];
    var totalVagas = Number(data.totalVagas) || 8;
    renderSlots(inscritos, totalVagas, abertas);

    if (data.chaveamento) {
      var qBox = document.getElementById('br-quartas');
      var sBox = document.getElementById('br-semis');
      var fBox = document.getElementById('br-final');

      if (qBox && Array.isArray(data.chaveamento.quartas)) {
        qBox.innerHTML = '';
        data.chaveamento.quartas.forEach(function (m) { qBox.appendChild(renderMatch(m)); });
      }
      if (sBox && Array.isArray(data.chaveamento.semis)) {
        sBox.innerHTML = '';
        data.chaveamento.semis.forEach(function (m) { sBox.appendChild(renderMatch(m)); });
      }
      if (fBox && data.chaveamento.final) {
        fBox.innerHTML = '';
        fBox.appendChild(renderMatch(data.chaveamento.final));
      }
      setText('br-campeao', data.chaveamento.campeao || 'A definir');
    }

    if (data.servidorOnline) {
      setText('srv-badge', data.servidorOnline.badge);
      setText('srv-titulo', data.servidorOnline.titulo);
      setText('srv-desc', data.servidorOnline.descricao);

      var passosList = document.getElementById('srv-passos');
      if (passosList && Array.isArray(data.servidorOnline.passos)) {
        passosList.innerHTML = '';
        data.servidorOnline.passos.forEach(function (p, idx) {
          var li = el('li');
          li.appendChild(el('b', '', '0' + (idx + 1)));
          li.appendChild(el('span', '', p));
          passosList.appendChild(li);
        });
      }
    }

    var regrasList = document.getElementById('regras-lista');
    if (regrasList && Array.isArray(data.regras)) {
      regrasList.innerHTML = '';
      data.regras.forEach(function (r, idx) {
        var li = el('li');
        li.appendChild(el('b', '', '0' + (idx + 1)));
        li.appendChild(el('span', '', r));
        regrasList.appendChild(li);
      });
    }

    var modsGrid = document.getElementById('mods-grid');
    if (modsGrid && Array.isArray(data.proximasModalidades)) {
      modsGrid.innerHTML = '';
      data.proximasModalidades.forEach(function (mod) {
        var card = el('div', 'mod-card');
        card.appendChild(el('h3', '', mod.nome));
        card.appendChild(el('p', '', mod.detalhe));
        modsGrid.appendChild(card);
      });
    }
  }

  function initEvents() {
    var btnPix = document.getElementById('btn-copy-pix');
    if (btnPix) {
      btnPix.addEventListener('click', function () {
        copyWithFeedback(btnPix, state.pix, 'Copiar Pix');
      });
    }

    var btnCupom = document.getElementById('btn-copy-cupom');
    if (btnCupom) {
      btnCupom.addEventListener('click', function () {
        copyWithFeedback(btnCupom, state.cupom, 'Copiar cupom: ' + state.cupom);
      });
    }

    var form = document.getElementById('form-inscricao');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var nome = (document.getElementById('inp-nome').value || '').trim();
        var nick = (document.getElementById('inp-nick').value || '').trim();
        var plat = (document.getElementById('inp-plat').value || '').trim();
        if (!nome || !nick) return;

        var msg =
          'Olá Davi! Quero confirmar minha vaga no ' + state.edicao +
          ' (' + state.jogo + ').\n' +
          '• Nome: ' + nome + '\n' +
          '• Nick/Time: ' + nick + '\n' +
          '• Plataforma: ' + plat + '\n' +
          'Segue o comprovante do Pix!';

        var url = 'https://wa.me/' + state.whatsapp + '?text=' + encodeURIComponent(msg);
        window.open(url, '_blank', 'noopener');
      });
    }
  }

  initEvents();

  var ultimoEstado = '';
  function buscarEstado(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }
  function atualizar() {
    buscarEstado(DATA_URL)
      .catch(function () { return buscarEstado(FALLBACK_URL); })
      .then(function (data) {
        var chave = JSON.stringify(data);
        if (chave !== ultimoEstado) { ultimoEstado = chave; renderTorneio(data); }
      })
      .catch(function () { renderSlots([], 8, false); });
  }
  atualizar();
  setInterval(atualizar, 15000);
})();
