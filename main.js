// Menu do celular, vitrine em abas, cena da Caverna e a Dex com filtro.
(function () {
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    menu.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });
    if (scrim) scrim.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  // A cena da Caverna aparece na vitrine e na seção Arenas; cada cópia com ids próprios.
  var art = document.getElementById("cave-art");
  if (art) {
    document.querySelectorAll(".cave-scene").forEach(function (box, n) {
      box.innerHTML = art.innerHTML.replace(/slabs/g, "slabs" + n).replace(/floor/g, "floor" + n);
    });
  }

  // Vitrine.
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  var current = 0;
  var timer = null;
  // A primeira já aparece pronta; as trocas entram com um esmaecer.
  function show(i, quiet) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      var on = k === current;
      s.classList.toggle("on", on);
      s.classList.toggle("enter", on && !quiet);
      s.hidden = !on;
    });
    tabs.forEach(function (t, k) {
      t.setAttribute("aria-selected", k === current ? "true" : "false");
      t.tabIndex = k === current ? 0 : -1;
    });
  }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  function start() {
    if (still || slides.length < 2) return;
    stop();
    timer = setInterval(function () { show(current + 1); }, 7000);
  }
  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { show(k); start(); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        show(current + (e.key === "ArrowRight" ? 1 : -1));
        tabs[current].focus();
        start();
      }
    });
  });
  document.querySelectorAll(".tabs .arrow").forEach(function (b) {
    b.addEventListener("click", function () { show(current + Number(b.dataset.step)); start(); });
  });
  var hero = document.querySelector(".hero");
  if (hero) {
    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);
    hero.addEventListener("focusin", stop);
    var x0 = null;
    hero.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) { show(current + (dx < 0 ? 1 : -1)); start(); }
      x0 = null;
    });
  }
  if (slides.length) { show(0, true); start(); }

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
    document.querySelectorAll('a[href="#trailer"].play').forEach(function (a) {
      a.addEventListener("click", function () { setTimeout(play, 450); });
    });
  }

  // Dex: dois adultos de cada elemento.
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
