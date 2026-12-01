// Cabeçalho flutuante, menu do celular, trailer e Dex com filtro.
(function () {
  var top = document.querySelector(".top");
  function onScroll() { if (top) top.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Menu do celular: fundo escurecido, "Fechar" e a página parada atrás.
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  var scrim = document.querySelector(".scrim");
  function setMenu(open) {
    if (!toggle) return;
    menu.classList.toggle("open", open);
    if (scrim) scrim.classList.toggle("open", open);
    document.body.classList.toggle("locked", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Fechar" : "Menu";
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    if (scrim) scrim.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  // Trailer: o botão grande toca com som; o link da vitrine desce até ele e já toca.
  var video = document.getElementById("trailer-video");
  var bigPlay = document.querySelector(".big-play");
  if (video && bigPlay) {
    var play = function () {
      bigPlay.hidden = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () { bigPlay.hidden = false; });
    };
    bigPlay.addEventListener("click", play);
    video.addEventListener("play", function () { bigPlay.hidden = true; });
    video.addEventListener("ended", function () { bigPlay.hidden = false; });
    document.querySelectorAll('a.play[href="#trailer"]').forEach(function (a) {
      a.addEventListener("click", function () { setTimeout(play, 450); });
    });
  }

  // Dex: dois adultos de cada elemento, em cartões com a cor do elemento.
  var mons = [
    ["auriflama", "Auriflama", "fogo", "Fogo"], ["cidraco", "Cidraco", "fogo", "Fogo"],
    ["marevia", "Marévia", "agua", "Água"], ["lacustrel", "Lacustrel", "agua", "Água"],
    ["guaravento", "Guaravento", "vento", "Vento"], ["azultor", "Azultor", "vento", "Vento"],
    ["raisoberano", "Raisoberano", "eletrico", "Elétrico"], ["rabbito-velocista-relampago", "Velocista Relâmpago", "eletrico", "Elétrico"],
    ["geordraco", "Geordraco", "terra", "Terra"], ["caimbira-memoria", "Caimbira", "terra", "Terra"],
    ["alvaneve", "Alvaneve", "gelo", "Gelo"], ["glacerol", "Glacerol", "gelo", "Gelo"],
    ["capimansa", "Capimansa", "natureza", "Natureza"], ["verdestrama", "Verdestrama", "natureza", "Natureza"],
    ["lupregente", "Lupregente", "sombra", "Sombra"], ["chaspiral-imperial", "Chaspiral Imperial", "sombra", "Sombra"],
    ["solguarda", "Solguarda", "luz", "Luz"], ["tecelao-da-aurora", "Tecelão da Aurora", "luz", "Luz"]
  ];
  var dex = document.getElementById("dex");
  if (dex) {
    dex.innerHTML = mons.map(function (m) {
      return '<div class="card" data-el="' + m[2] + '" style="--c:var(--el-' + m[2] + ')"><div class="face">' +
        '<div class="top-row"><span>Dex</span><span>Adulto</span></div>' +
        '<img src="img/mon-' + m[0] + '.webp" alt="' + m[1] + ', elemento ' + m[3] + '" loading="lazy">' +
        "<b>" + m[1] + "</b><small>" + m[3] + "</small></div></div>";
    }).join("");
    var cards = Array.prototype.slice.call(dex.children);
    document.querySelectorAll(".filters button").forEach(function (b, _, all) {
      b.addEventListener("click", function () {
        all.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        cards.forEach(function (c) { c.hidden = b.dataset.el !== "todos" && c.dataset.el !== b.dataset.el; });
      });
    });
  }
})();
