// Filtro de projetos, controle das animações e item ativo do menu.
(function () {
  // Filtro de projetos
  var botoes = document.querySelectorAll('.filtro');
  var cartoes = document.querySelectorAll('#lista-projetos .cartao');
  var contagem = document.getElementById('contagem');
  var botaoMais = document.getElementById('mais-projetos');
  var DESTAQUES = 6;           // em "Todos", mostra primeiro os destaques
  var expandido = false;
  var catAtual = 'todos';
  function filtrar(cat) {
    catAtual = cat;
    var n = 0, total = 0;
    cartoes.forEach(function (c) {
      var mostra = cat === 'todos' || (c.dataset.cat || '').split(' ').indexOf(cat) !== -1;
      if (mostra) total++;
      if (mostra && cat === 'todos' && !expandido && total > DESTAQUES) mostra = false;
      c.hidden = !mostra;
      if (mostra) n++;
    });
    botoes.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filtro === cat)); });
    var resto = total - n;
    botaoMais.hidden = resto === 0;
    botaoMais.textContent = 'Mostrar mais ' + resto + (resto === 1 ? ' projeto' : ' projetos');
    contagem.textContent = n === total
      ? 'Mostrando ' + n + (n === 1 ? ' projeto' : ' projetos')
      : 'Mostrando ' + n + ' de ' + total + ' projetos';
  }
  botoes.forEach(function (b) { b.addEventListener('click', function () { filtrar(b.dataset.filtro); }); });
  botaoMais.addEventListener('click', function () {
    var primeiroNovo = null;
    expandido = true;
    filtrar(catAtual);
    botaoMais.setAttribute('aria-expanded', 'true');
    // leva o foco ao primeiro cartão que apareceu
    var visiveis = document.querySelectorAll('#lista-projetos .cartao:not([hidden])');
    primeiroNovo = visiveis[DESTAQUES];
    if (primeiroNovo) {
      primeiroNovo.setAttribute('tabindex', '-1');
      primeiroNovo.focus();
    }
  });
  filtrar('todos');

  // Animações dos personagens: começam paradas se o sistema pede menos movimento
  var botaoAnim = document.getElementById('animacoes');
  var sprites = document.querySelectorAll('.sprite[data-animado]');
  function animar(liga) {
    sprites.forEach(function (s) { s.src = liga ? s.dataset.animado : s.dataset.parado; });
    botaoAnim.setAttribute('aria-pressed', String(liga));
    botaoAnim.textContent = liga ? 'Pausar animações' : 'Animar personagens';
  }
  var reduzir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  animar(!reduzir);
  botaoAnim.addEventListener('click', function () { animar(botaoAnim.getAttribute('aria-pressed') !== 'true'); });

  // Item do menu da seção visível
  var links = {};
  document.querySelectorAll('.menu a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var a = links[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { obs.observe(s); });
  }
})();
