// Página de álbuns: foto ampliada que passa só pelas fotos do mesmo álbum.
(function () {
  var fotos = window.FOTOS || [];
  var caixa = document.getElementById('caixa-foto');
  if (!caixa || typeof caixa.showModal !== 'function') return; // sem suporte: os links abrem a imagem
  var cImg = document.getElementById('caixa-img');
  var cLeg = document.getElementById('caixa-leg');
  var origem = null, lista = [], pos = 0;
  function pintar() {
    var f = fotos[lista[pos]];
    cImg.src = f.src; cImg.alt = f.leg + ', foto ' + (pos + 1) + ' de ' + lista.length;
    cLeg.textContent = (pos + 1) + ' de ' + lista.length + ' · ' + f.leg;
  }
  function abrir(i, de) {
    var alb = fotos[i].alb;
    lista = [];
    fotos.forEach(function (f, k) { if (f.alb === alb) lista.push(k); });
    pos = lista.indexOf(i); origem = de; pintar(); caixa.showModal();
    document.getElementById('caixa-fechar').focus();
  }
  function passo(d) { pos = (pos + d + lista.length) % lista.length; pintar(); }
  document.querySelectorAll('.album-grade a').forEach(function (a) {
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
  caixa.addEventListener('close', function () { if (origem) origem.focus(); });
})();
