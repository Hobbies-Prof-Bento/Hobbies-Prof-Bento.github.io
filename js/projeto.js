// Página de projeto: abas, galeria e foto ampliada.
(function () {
  var fotos = window.FOTOS || [];

  // Abas (setas do teclado mudam de aba; o endereço guarda a aba aberta)
  var abas = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var paineis = abas.map(function (a) { return document.getElementById(a.getAttribute('aria-controls')); });
  function abrirAba(i, foco) {
    abas.forEach(function (a, k) {
      var ativa = k === i;
      a.setAttribute('aria-selected', String(ativa));
      a.tabIndex = ativa ? 0 : -1;
      paineis[k].hidden = !ativa;
    });
    if (foco) abas[i].focus();
  }
  abas.forEach(function (a, i) {
    a.addEventListener('click', function () {
      abrirAba(i);
      history.replaceState(null, '', '#' + a.id.replace('aba-', ''));
    });
    a.addEventListener('keydown', function (e) {
      var n = abas.length, j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % n;
      if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = n - 1;
      if (j !== null) { e.preventDefault(); abrirAba(j, true); }
    });
  });
  function abaDoEndereco() {
    return abas.findIndex(function (a) { return '#' + a.id.replace('aba-', '') === location.hash; });
  }
  if (abas.length) {
    var inicial = abaDoEndereco();
    abrirAba(inicial < 0 ? 0 : inicial);
    // Links internos para uma aba (ex.: #galeria) abrem a aba e rolam até ela
    window.addEventListener('hashchange', function () {
      var k = abaDoEndereco();
      if (k >= 0) { abrirAba(k, true); abas[k].scrollIntoView({ block: 'start' }); }
    });
  }

  // Galeria do topo: miniaturas trocam a foto principal
  var foto = document.getElementById('foto');
  var fotoLink = document.getElementById('foto-link');
  var legenda = document.getElementById('foto-legenda');
  var minis = Array.prototype.slice.call(document.querySelectorAll('.miniaturas .mini'));
  var atual = 0;
  function mostrar(i) {
    atual = i;
    var f = fotos[i];
    foto.src = f.src; foto.alt = f.leg; foto.width = f.w; foto.height = f.h;
    fotoLink.href = f.src; fotoLink.dataset.i = i;
    legenda.textContent = f.leg;
    minis.forEach(function (m, k) { if (k === i) m.setAttribute('aria-current', 'true'); else m.removeAttribute('aria-current'); });
  }
  minis.forEach(function (m, i) {
    m.addEventListener('click', function (e) { e.preventDefault(); mostrar(i); });
  });

  // Foto ampliada
  var caixa = document.getElementById('caixa-foto');
  if (!caixa || typeof caixa.showModal !== 'function') return; // sem suporte: os links abrem a imagem
  var cImg = document.getElementById('caixa-img');
  var cLeg = document.getElementById('caixa-leg');
  var origem = null, idx = 0;
  function pintar() {
    var f = fotos[idx];
    cImg.src = f.src; cImg.alt = f.leg;
    cLeg.textContent = (idx + 1) + ' de ' + fotos.length + ' · ' + f.leg;
  }
  function abrir(i, de) {
    idx = i; origem = de; pintar(); caixa.showModal();
    document.getElementById('caixa-fechar').focus();
  }
  function passo(d) { idx = (idx + d + fotos.length) % fotos.length; pintar(); }
  document.querySelectorAll('.galeria-principal, .grade-fotos a').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); abrir(Number(a.dataset.i), a); });
  });
  document.getElementById('caixa-ant').addEventListener('click', function () { passo(-1); });
  document.getElementById('caixa-prox').addEventListener('click', function () { passo(1); });
  document.getElementById('caixa-fechar').addEventListener('click', function () { caixa.close(); });
  caixa.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); passo(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); passo(-1); }
  });
  caixa.addEventListener('click', function (e) { if (e.target === caixa) caixa.close(); });
  caixa.addEventListener('close', function () {
    if (origem && origem.classList.contains('galeria-principal')) mostrar(idx);
    if (origem) origem.focus();
  });
})();
