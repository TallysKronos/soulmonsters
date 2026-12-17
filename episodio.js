// Capa em camadas do episódio: segue a rolagem e o mouse; o botão troca a capa pelo vídeo.
(function () {
  var stage = document.querySelector(".ep-stage");
  if (!stage) return;
  var video = stage.querySelector("video"), play = stage.querySelector(".ep-play");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var mx = 0, my = 0, x = 0, y = 0, raf = 0, visible = false;
  function step() {
    raf = 0;
    var box = stage.getBoundingClientRect();
    var scroll = (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
    var tx = Math.max(-1, Math.min(1, mx - scroll * 0.7)), ty = Math.max(-1, Math.min(1, my + scroll));
    x += (tx - x) * 0.12; y += (ty - y) * 0.12;
    stage.style.setProperty("--px", x.toFixed(3)); stage.style.setProperty("--py", y.toFixed(3));
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.004) wake();
  }
  function wake() { if (!raf && visible && video.hidden && !calm.matches) raf = requestAnimationFrame(step); }
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; wake(); }).observe(stage);
  addEventListener("scroll", wake, { passive: true });
  stage.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var b = stage.getBoundingClientRect();
    mx = (e.clientX - b.left) / b.width * 2 - 1; my = (e.clientY - b.top) / b.height * 2 - 1; wake();
  });
  stage.addEventListener("pointerleave", function () { mx = my = 0; wake(); });
  function cover() { video.hidden = true; play.hidden = false; wake(); }
  play.addEventListener("click", function () {
    var other = document.getElementById("trailer-video"); if (other) other.pause();
    video.hidden = false; play.hidden = true; video.focus({ preventScroll: true });
    video.play().catch(function (err) { if (err.name !== "AbortError" && err.name !== "NotAllowedError") cover(); });
  });
  video.addEventListener("ended", function () { if (document.fullscreenElement) document.exitFullscreen(); cover(); play.focus({ preventScroll: true }); });
  var other = document.getElementById("trailer-video");
  if (other) other.addEventListener("play", function () { video.pause(); });
})();
