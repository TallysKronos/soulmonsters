// Menu do celular e carrossel da vitrine.
(function () {
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".dots button"));
  if (slides.length < 2) return;
  var current = 0;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timer = null;

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      s.classList.toggle("on", k === current);
      s.setAttribute("aria-hidden", k === current ? "false" : "true");
    });
    dots.forEach(function (d, k) { d.setAttribute("aria-current", k === current ? "true" : "false"); });
  }

  function start() {
    if (still) return;
    stop();
    timer = setInterval(function () { show(current + 1); }, 6500);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  dots.forEach(function (d, k) {
    d.addEventListener("click", function () { show(k); start(); });
  });
  var hero = document.querySelector(".hero");
  hero.addEventListener("mouseenter", stop);
  hero.addEventListener("mouseleave", start);
  hero.addEventListener("focusin", stop);

  // Arrastar para o lado troca o destaque no celular.
  var x0 = null;
  hero.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) { show(current + (dx < 0 ? 1 : -1)); start(); }
    x0 = null;
  });

  show(0);
  start();
})();
