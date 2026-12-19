(function () {
  'use strict';

  var DATA_URL = '/data/torneio-atual.json';
  var state = {
    pix: '',
    whatsapp: '557196815876',
    edicao: 'Edição #1',
    jogo: 'PES 2014 / PPSSPP Online',
    cupom: 'TORNEIO10'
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
    var done = function () {
      button.textContent = 'Copiado!';
      setTimeout(function () {
        button.textContent = defaultLabel;
      }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).then(done).catch(done);
    } else {
      var temp = document.createElement('textarea');
      temp.value = textToCopy;
      document.body.appendChild(temp);
      temp.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(temp);
      done();
    }
  }

  function renderMatch(match) {
    var box = el('div', 'match');
    var row1 = el('div', 'match-row');
    row1.appendChild(el('span', '', match.p1 || 'A definir'));
    row1.appendChild(el('span', 'match-score', match.g1 !== undefined ? match.g1 : '-'));

    var row2 = el('div', 'match-row');
    row2.appendChild(el('span', '', match.p2 || 'A definir'));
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

  function renderTorneio(data) {
    state.pix = data.chavePix || state.pix;
    state.whatsapp = data.whatsappNumero || state.whatsapp;
    state.edicao = data.edicao || state.edicao;
    state.jogo = data.jogo || state.jogo;
    state.cupom = data.cupomFutStore || state.cupom;

    setText('t-status', data.status);
    setText('t-edicao', data.edicao);
    setText('t-subtitulo', data.subtitulo);
    setText('t-jogo', data.jogo);
    setText('t-data', data.dataHora);
    setText('t-inscricao', data.inscricaoValor);
    setText('t-premio', data.premiacaoValor);
    var abertas = /aberta/i.test(data.status || '') && !!state.pix;
    setText('t-panel-title', abertas ? 'Garanta sua vaga' : 'Inscrições em breve');
    setText('t-divisao', abertas
      ? (data.divisao || '') + '. Vaga confirmada após envio do comprovante.'
      : 'Estamos testando o X1 online antes de abrir. Não envie Pix ainda — as vagas abrem depois do teste.');
    setText('vagas-sub', abertas
      ? 'Assim que seu comprovante é confirmado no WhatsApp, seu nick entra na lista e no sorteio da chave.'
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
    var tgLink = document.getElementById('link-telegram');
    if (tgLink && data.grupoTelegram) tgLink.href = data.grupoTelegram;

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

  fetch(DATA_URL, { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(renderTorneio)
    .catch(function () {
      renderSlots([], 8, false);
    });
})();
