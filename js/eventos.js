// Página de eventos: filtro por tipo e álbum de fotos de cada evento.
(function () {
  var ALBUNS = window.ALBUNS || {};

  // ---------- filtro ----------
  var botoes = document.querySelectorAll('.filtro');
  var itens = document.querySelectorAll('.evento, .evento-curto');
  var anos = document.querySelectorAll('.ano');
  var contagem = document.getElementById('ev-contagem');
  var vazio = document.getElementById('ev-vazio');
  var total = itens.length;

  function filtrar(tipo) {
    var n = 0;
    itens.forEach(function (el) {
      var mostra = tipo === 'todos' || el.dataset.tipo === tipo;
      el.hidden = !mostra;
      if (mostra) n++;
    });
    anos.forEach(function (a) {
      a.hidden = !a.querySelector('.evento:not([hidden]), .evento-curto:not([hidden])');
      var tit = a.querySelector('.ev-sem-foto-tit');
      if (tit) tit.hidden = !a.querySelector('.evento:not([hidden])') || !a.querySelector('.evento-curto:not([hidden])');
    });
    botoes.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filtro === tipo)); });
    contagem.textContent = n === total ? 'Mostrando ' + n + ' eventos' : 'Mostrando ' + n + ' de ' + total + ' eventos';
    vazio.hidden = n !== 0;
  }
  botoes.forEach(function (b) { b.addEventListener('click', function () { filtrar(b.dataset.filtro); }); });
  document.querySelectorAll('[data-filtro-limpar]').forEach(function (b) { b.addEventListener('click', function () { filtrar('todos'); }); });

  // ---------- álbum ----------
  var caixa = document.getElementById('caixa-foto');
  var img = document.getElementById('caixa-img');
  var tit = document.getElementById('caixa-tit');
  var leg = document.getElementById('caixa-leg');
  var cont = document.getElementById('caixa-cont');
  var mini = document.getElementById('caixa-mini');
  var ant = document.getElementById('caixa-ant');
  var prox = document.getElementById('caixa-prox');
  var album = null, slug = null, i = 0, origem = null;

  function mostrar(k) {
    i = (k + album.f.length) % album.f.length;
    var f = album.f[i];
    img.src = f.g;
    img.alt = f.leg;
    leg.textContent = f.leg;
    if (f.cred) {
      var c = document.createElement('span');
      c.className = 'caixa-cred';
      c.textContent = f.cred;
      leg.appendChild(c);
    }
    cont.textContent = 'Foto ' + (i + 1) + ' de ' + album.f.length;
    var sozinha = album.f.length < 2;
    ant.disabled = sozinha; prox.disabled = sozinha;
    mini.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-current', String(j === i)); });
    var atual = mini.children[i];
    if (atual && atual.scrollIntoView) atual.scrollIntoView({ block: 'nearest', inline: 'center' });
    // pré-carrega a próxima
    if (!sozinha) { var p = new Image(); p.src = album.f[(i + 1) % album.f.length].g; }
  }

  function abrir(s, k, el) {
    album = ALBUNS[s]; if (!album) return;
    slug = s; origem = el || document.activeElement;
    tit.textContent = album.t + ' · ' + album.q;
    mini.innerHTML = '';
    album.f.forEach(function (f, j) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Foto ' + (j + 1) + ': ' + f.leg);
      var m = document.createElement('img');
      m.src = f.g.replace(/\.jpg$/, '-p.jpg'); m.alt = ''; m.loading = 'lazy';
      b.appendChild(m);
      b.addEventListener('click', function () { mostrar(j); });
      li.appendChild(b); mini.appendChild(li);
    });
    mostrar(k || 0);
    if (typeof caixa.showModal === 'function') caixa.showModal(); else caixa.setAttribute('open', '');
    history.replaceState(null, '', '#' + s);
  }

  function fechar() {
    if (caixa.open) caixa.close();
  }
  caixa.addEventListener('close', function () {
    if (origem && origem.focus) origem.focus();
  });

  document.querySelectorAll('[data-album]').forEach(function (b) {
    b.addEventListener('click', function () { abrir(b.dataset.album, 0, b); });
  });
  ant.addEventListener('click', function () { mostrar(i - 1); });
  prox.addEventListener('click', function () { mostrar(i + 1); });
  document.getElementById('caixa-fechar').addEventListener('click', fechar);
  caixa.addEventListener('click', function (ev) { if (ev.target === caixa) fechar(); });
  caixa.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); mostrar(i - 1); }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); mostrar(i + 1); }
  });
  // deslizar no celular
  var x0 = null;
  img.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; }, { passive: true });
  img.addEventListener('touchend', function (ev) {
    if (x0 === null) return;
    var dx = ev.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) mostrar(dx < 0 ? i + 1 : i - 1);
  });

  // link direto (eventos/#slug) abre o álbum do evento; links antigos de fotos/ também chegam aqui
  var alvo = decodeURIComponent(location.hash.slice(1));
  if (alvo && ALBUNS[alvo]) {
    var card = document.getElementById(alvo);
    if (card) card.scrollIntoView();
    var bt = card && card.querySelector('[data-album]');
    abrir(alvo, 0, bt);
  }
  filtrar('todos');
})();
