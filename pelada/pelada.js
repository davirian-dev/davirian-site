(function () {
  'use strict';

  var STORAGE_KEY = 'davirian_pelada_players_v1';
  var WHATSAPP_FUTSTORE = '5571996815876';
  var TEAM_NAMES = ['Time Verde 🟢', 'Time Azul 🔵', 'Time Laranja 🟠', 'Time Branco ⚪'];

  var players = [];
  var lastTeams = [];
  var timerSec = 600;
  var timerId = null;
  var scoreA = 0;
  var scoreB = 0;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function savePlayers() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
    } catch (e) {}
  }

  function loadPlayers() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) players = parsed;
      }
    } catch (e) {}
  }

  function cleanLine(line) {
    return line
      .replace(/^[\s\d\.\-\)\(\•\*\[\]✅⚽🔥👉]+/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function parseListText(text) {
    var lines = (text || '').split(/\r?\n/);
    var existingMap = {};
    players.forEach(function (p) {
      existingMap[p.name.toLowerCase()] = p;
    });

    var next = [];
    var seen = {};
    lines.forEach(function (line) {
      var name = cleanLine(line);
      if (!name || name.length < 2) return;
      var key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      var prev = existingMap[key];
      next.push({
        name: name,
        stars: prev ? prev.stars : 3,
        gk: prev ? prev.gk : /\b(gk|gol|goleiro)\b/i.test(name)
      });
    });

    players = next;
    savePlayers();
    renderPlayers();
  }

  function renderPlayers() {
    var list = document.getElementById('players-list');
    if (!list) return;
    list.innerHTML = '';

    players.forEach(function (p, idx) {
      var row = el('div', 'p-row');
      row.appendChild(el('span', 'p-name', (idx + 1) + '. ' + p.name));

      var tools = el('div', 'p-tools');
      var starsWrap = el('div', 'stars');
      for (var s = 1; s <= 5; s++) {
        (function (starVal) {
          var sb = el('button', starVal <= p.stars ? 'star-btn on' : 'star-btn', '★');
          sb.type = 'button';
          sb.title = starVal + ' estrela(s)';
          sb.addEventListener('click', function () {
            players[idx].stars = starVal;
            savePlayers();
            renderPlayers();
          });
          starsWrap.appendChild(sb);
        })(s);
      }
      tools.appendChild(starsWrap);

      var gkBtn = el('button', p.gk ? 'gk-btn on' : 'gk-btn', 'GOL');
      gkBtn.type = 'button';
      gkBtn.title = 'Marcar como goleiro';
      gkBtn.addEventListener('click', function () {
        players[idx].gk = !players[idx].gk;
        savePlayers();
        renderPlayers();
      });
      tools.appendChild(gkBtn);

      var delBtn = el('button', 'del-btn', '×');
      delBtn.type = 'button';
      delBtn.title = 'Remover jogador';
      delBtn.addEventListener('click', function () {
        players.splice(idx, 1);
        savePlayers();
        renderPlayers();
      });
      tools.appendChild(delBtn);

      row.appendChild(tools);
      list.appendChild(row);
    });
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function drawTeams() {
    var numTeams = Number(document.getElementById('num-teams').value) || 2;
    if (players.length < numTeams) {
      var sum = document.getElementById('draw-summary');
      if (sum) sum.textContent = 'Adicione pelo menos ' + numTeams + ' jogadores para sortear.';
      return;
    }

    var teams = [];
    for (var i = 0; i < numTeams; i++) {
      teams.push({ name: TEAM_NAMES[i] || ('Time ' + (i + 1)), members: [], totalStars: 0 });
    }

    var gks = shuffle(players.filter(function (p) { return p.gk; }))
      .sort(function (a, b) { return b.stars - a.stars; });
    var field = shuffle(players.filter(function (p) { return !p.gk; }))
      .sort(function (a, b) { return b.stars - a.stars; });

    function assignBalanced(list) {
      list.forEach(function (player) {
        teams.sort(function (a, b) {
          if (a.members.length !== b.members.length) return a.members.length - b.members.length;
          return a.totalStars - b.totalStars;
        });
        teams[0].members.push(player);
        teams[0].totalStars += player.stars;
      });
    }

    assignBalanced(gks);
    assignBalanced(field);

    // Restaura ordem original dos nomes dos times
    teams.sort(function (a, b) {
      return TEAM_NAMES.indexOf(a.name) - TEAM_NAMES.indexOf(b.name);
    });

    lastTeams = teams;
    renderTeams(teams);
  }

  function renderTeams(teams) {
    var grid = document.getElementById('teams-grid');
    var summary = document.getElementById('draw-summary');
    var copyBtn = document.getElementById('btn-copy-teams');
    if (!grid) return;
    grid.innerHTML = '';

    teams.forEach(function (team) {
      var avg = team.members.length ? (team.totalStars / team.members.length).toFixed(1) : '0.0';
      var card = el('div', 'team-card');
      var head = el('div', 'team-head');
      head.appendChild(el('strong', '', team.name));
      head.appendChild(el('span', '', '★ ' + avg));
      card.appendChild(head);

      var ul = el('ul', 'team-list');
      team.members.forEach(function (m) {
        var li = el('li');
        li.appendChild(el('span', '', (m.gk ? '🧤 ' : '⚽ ') + m.name));
        li.appendChild(el('small', '', m.stars + '★'));
        ul.appendChild(li);
      });
      card.appendChild(ul);
      grid.appendChild(card);
    });

    var pct = balancePct(teams);
    if (summary) {
      summary.textContent = players.length + ' jogadores divididos em ' + teams.length + ' times · equilíbrio de ' + pct + '% pelas estrelas.';
    }
    if (copyBtn) copyBtn.disabled = false;
    var pill = document.getElementById('balance-pill');
    if (pill) {
      pill.textContent = '⚖️ Equilíbrio do sorteio: ' + pct + '%' + (pct >= 95 ? ' — jogo parelho, sem desculpa' : pct >= 85 ? ' — bem equilibrado' : ' — ajusta as estrelas e sorteia de novo');
      pill.classList.add('on');
    }
    var shareRow = document.getElementById('share-row');
    if (shareRow) shareRow.hidden = false;
    renderRodadaCard(teams, pct);
  }

  function balancePct(teams) {
    var avgs = teams.filter(function (t) { return t.members.length; })
      .map(function (t) { return t.totalStars / t.members.length; });
    if (avgs.length < 2) return 100;
    var max = Math.max.apply(null, avgs);
    var min = Math.min.apply(null, avgs);
    var mean = avgs.reduce(function (a, b) { return a + b; }, 0) / avgs.length;
    if (!mean) return 100;
    var pct = Math.round(100 - ((max - min) / mean) * 100);
    return Math.max(0, Math.min(100, pct));
  }

  function renderRodadaCard(teams, pct) {
    var card = document.getElementById('rodada-card');
    if (!card) return;
    card.innerHTML = '';
    card.appendChild(el('div', 'rc-kicker', 'FutGamer · davirian.live/pelada'));
    card.appendChild(el('h3', '', '⚽ Times da rodada'));
    card.appendChild(el('p', 'rc-sub', 'Equilíbrio do sorteio: ' + pct + '% · sorteado por estrelas, sem panelinha'));
    var wrap = el('div', 'rc-teams');
    teams.forEach(function (team) {
      var box = el('div', 'rc-team');
      var avg = team.members.length ? (team.totalStars / team.members.length).toFixed(1) : '0.0';
      box.appendChild(el('strong', '', team.name + ' · ★ ' + avg));
      team.members.forEach(function (m) {
        box.appendChild(el('span', '', (m.gk ? '🧤 ' : '• ') + m.name));
      });
      wrap.appendChild(box);
    });
    card.appendChild(wrap);
    var foot = el('div', 'rc-foot');
    foot.innerHTML = '🏆 <b>1ª Copa FutGamer</b> no Bola na Rede — em breve, sem data nem inscrição aberta ainda. Ficha e regras: <a href="/torneios/">davirian.live/torneios</a>';
    card.appendChild(foot);
    card.classList.add('on');
  }

  function downloadCard() {
    if (!lastTeams.length) return;
    var pct = balancePct(lastTeams);
    var W = 1080, H = 370 + Math.ceil(lastTeams.length / 2) * 430 + 230;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0d2b1a'); grad.addColorStop(0.55, '#0b1e38'); grad.addColorStop(1, '#071426');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#22e07a';
    ctx.font = '900 34px Inter, Arial, sans-serif';
    ctx.fillText('FUTGAMER · DAVIRIAN.LIVE/PELADA', 70, 110);
    ctx.fillStyle = '#f2f7ff';
    ctx.font = '900 84px Inter, Arial, sans-serif';
    ctx.fillText('Times da rodada', 70, 215);
    ctx.fillStyle = '#a9bed8';
    ctx.font = '600 40px Inter, Arial, sans-serif';
    ctx.fillText('Equilíbrio do sorteio: ' + pct + '%', 70, 285);
    var colW = (W - 140 - 40) / Math.min(lastTeams.length, 2);
    lastTeams.forEach(function (team, i) {
      var x = 70 + (i % 2) * (colW + 40);
      var y = 370 + Math.floor(i / 2) * 430;
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, colW, 390, 28); else ctx.rect(x, y, colW, 390);
      ctx.stroke();
      var avg = team.members.length ? (team.totalStars / team.members.length).toFixed(1) : '0.0';
      ctx.fillStyle = '#22e07a';
      ctx.font = '900 42px Inter, Arial, sans-serif';
      ctx.fillText(team.name.replace(/\s*[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\s*/gu, ' ').trim() + ' ★' + avg, x + 36, y + 72, colW - 60);
      ctx.fillStyle = '#f2f7ff';
      ctx.font = '600 40px Inter, Arial, sans-serif';
      team.members.slice(0, 7).forEach(function (m, j) {
        ctx.fillText((m.gk ? '🧤 ' : '• ') + m.name, x + 36, y + 140 + j * 52, colW - 60);
      });
    });
    ctx.fillStyle = '#a9bed8';
    ctx.font = '700 36px Inter, Arial, sans-serif';
    ctx.fillText('🏆 1ª Copa FutGamer · em breve', 70, H - 130);
    ctx.fillStyle = '#22e07a';
    ctx.font = '900 40px Inter, Arial, sans-serif';
    ctx.fillText('davirian.live/torneios', 70, H - 70);
    var a = document.createElement('a');
    a.download = 'times-da-rodada-futgamer.png';
    a.href = cv.toDataURL('image/png');
    a.click();
  }

  function buildWhatsAppText() {
    var lines = ['⚽ *ESCALAÇÃO DA PELADA* ⚽', ''];
    lastTeams.forEach(function (team) {
      var avg = team.members.length ? (team.totalStars / team.members.length).toFixed(1) : '0.0';
      lines.push('*' + team.name + '* (★ ' + avg + ')');
      team.members.forEach(function (m) {
        lines.push((m.gk ? '🧤 ' : '• ') + m.name);
      });
      lines.push('');
    });
    lines.push('⚖️ Equilíbrio do sorteio: ' + balancePct(lastTeams) + '%');
    lines.push('🎲 Sorteado em https://davirian.live/pelada/');
    lines.push('🏆 1ª Copa FutGamer em breve — sem data nem inscrição aberta ainda: davirian.live/torneios');
    return lines.join('\n');
  }

  function updateTimerDisplay() {
    var m = Math.floor(timerSec / 60);
    var s = timerSec % 60;
    var disp = document.getElementById('timer-display');
    if (disp) {
      disp.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }
  }

  function initEvents() {
    var btnParse = document.getElementById('btn-parse');
    var rawEl = document.getElementById('raw-list');
    if (btnParse && rawEl) {
      btnParse.addEventListener('click', function () {
        parseListText(rawEl.value);
      });
    }

    var btnSample = document.getElementById('btn-sample');
    if (btnSample && rawEl) {
      btnSample.addEventListener('click', function () {
        rawEl.value = [
          '1. Davi',
          '2. Lucas (GOL)',
          '3. Matheus',
          '4. Gabriel',
          '5. Rafael (GOL)',
          '6. João',
          '7. Kauã',
          '8. Bruno',
          '9. Felipe',
          '10. Pedro'
        ].join('\n');
        parseListText(rawEl.value);
        drawTeams();
      });
    }

    var btnClear = document.getElementById('btn-clear');
    if (btnClear && rawEl) {
      btnClear.addEventListener('click', function () {
        rawEl.value = '';
        players = [];
        lastTeams = [];
        savePlayers();
        renderPlayers();
        var grid = document.getElementById('teams-grid');
        if (grid) grid.innerHTML = '';
        var copyBtn = document.getElementById('btn-copy-teams');
        if (copyBtn) copyBtn.disabled = true;
        var pill = document.getElementById('balance-pill');
        if (pill) pill.classList.remove('on');
        var shareRow = document.getElementById('share-row');
        if (shareRow) shareRow.hidden = true;
        var card = document.getElementById('rodada-card');
        if (card) { card.classList.remove('on'); card.innerHTML = ''; }
        var summary = document.getElementById('draw-summary');
        if (summary) summary.textContent = 'Carregue a lista e clique em sortear para equilibrar por estrelas e goleiros.';
      });
    }

    var btnDraw = document.getElementById('btn-draw');
    if (btnDraw) btnDraw.addEventListener('click', drawTeams);

    var btnCopy = document.getElementById('btn-copy-teams');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        if (!lastTeams.length) return;
        var text = buildWhatsAppText();
        var showCopyMsg = function (label) {
          btnCopy.textContent = label;
          setTimeout(function () { btnCopy.textContent = 'Copiar pro WhatsApp 📋'; }, 1800);
        };
        var fallbackCopy = function () {
          var temp = document.createElement('textarea');
          temp.value = text;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          var copied = false;
          try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
          document.body.removeChild(temp);
          showCopyMsg(copied ? 'Escalação copiada! ✅' : 'Falha ao copiar');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text)
            .then(function () { showCopyMsg('Escalação copiada! ✅'); })
            .catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    }

    var btnShare = document.getElementById('btn-share-wa');
    if (btnShare) {
      btnShare.addEventListener('click', function () {
        if (!lastTeams.length) return;
        window.open('https://wa.me/?text=' + encodeURIComponent(buildWhatsAppText()), '_blank', 'noopener');
      });
    }
    var btnCard = document.getElementById('btn-card');
    if (btnCard) btnCard.addEventListener('click', downloadCard);

    var minsSelect = document.getElementById('timer-mins');
    var btnStart = document.getElementById('btn-t-start');
    var btnPause = document.getElementById('btn-t-pause');
    var btnReset = document.getElementById('btn-t-reset');

    if (minsSelect) {
      minsSelect.addEventListener('change', function () {
        if (timerId) { clearInterval(timerId); timerId = null; }
        timerSec = (Number(minsSelect.value) || 10) * 60;
        updateTimerDisplay();
      });
    }
    if (btnStart) {
      btnStart.addEventListener('click', function () {
        if (timerId) return;
        timerId = setInterval(function () {
          if (timerSec > 0) {
            timerSec--;
            updateTimerDisplay();
          } else {
            clearInterval(timerId);
            timerId = null;
          }
        }, 1000);
      });
    }
    if (btnPause) {
      btnPause.addEventListener('click', function () {
        if (timerId) { clearInterval(timerId); timerId = null; }
      });
    }
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        if (timerId) { clearInterval(timerId); timerId = null; }
        timerSec = (Number(minsSelect && minsSelect.value) || 10) * 60;
        updateTimerDisplay();
      });
    }

    document.querySelectorAll('[data-score]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var side = btn.getAttribute('data-score');
        var delta = Number(btn.getAttribute('data-delta')) || 0;
        if (side === 'a') {
          scoreA = Math.max(0, scoreA + delta);
          document.getElementById('score-a').textContent = String(scoreA);
        } else {
          scoreB = Math.max(0, scoreB + delta);
          document.getElementById('score-b').textContent = String(scoreB);
        }
      });
    });

    // FutStore pausada (26/12/2026): fardamento sem pedido/orcamento ate a loja
    // reabrir com OK do Davi. Religar = tirar o fieldset disabled do HTML e esta trava.
    var FUTSTORE_PAUSADA = true;
    var formFard = document.getElementById('form-fardamento');
    if (formFard) {
      formFard.addEventListener('submit', function (e) {
        e.preventDefault();
        if (FUTSTORE_PAUSADA) { alert('Fardamento pausado no momento: a FutStore está com as vendas pausadas, sem pedidos nem orçamentos agora.'); return; }
        var nomeTime = (document.getElementById('f-time').value || '').trim();
        var qtd = (document.getElementById('f-qtd').value || '').trim();
        var cor = (document.getElementById('f-cor').value || '').trim();
        if (!nomeTime) return;
        var msg =
          'Olá Davi! Vim pelo Sorteador de Peladas (davirian.live/pelada) e quero orçamento de fardamento na FutStore:\n' +
          '• Time/Pelada: ' + nomeTime + '\n' +
          '• Quantidade: ' + qtd + ' camisas\n' +
          (cor ? '• Estilo/Cor: ' + cor : '');
        window.open('https://wa.me/' + WHATSAPP_FUTSTORE + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      });
    }
  }

  loadPlayers();
  renderPlayers();
  updateTimerDisplay();
  initEvents();
})();
