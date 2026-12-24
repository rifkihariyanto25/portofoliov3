/*
 * Kartu ID di hero bisa ditarik dengan mouse atau jari.
 * Fisika pegas sederhana, tanpa library. Hanya properti translate, rotate, dan transform.
 * Loop animasi berjalan hanya saat kartu ditarik atau sedang memantul kembali.
 * Mati bila prefers-reduced-motion aktif (kartu tetap diam seperti di HTML/CSS).
 */
(function () {
  "use strict";

  var hang = document.querySelector(".id-hang");
  if (!hang || !window.requestAnimationFrame) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var swing = hang.querySelector(".id-swing");
  var card = hang.querySelector(".id-card");
  var strap = hang.querySelector(".id-strap");
  if (!swing || !card || !strap) return;

  var img = card.querySelector("img");
  if (img) img.draggable = false;
  hang.classList.add("is-live");

  var R = 90; // jarak tarik nyaman (px), lewat dari ini terasa berat
  var UP = 30; // batas tarik ke atas (px)
  var K = 90; // kekakuan pegas
  var C = 7; // redaman (pegas memantul sedikit)

  var x = 0, y = 0, vx = 0, vy = 0;
  var tx = 0, ty = 0;
  var dragging = false, raf = 0, last = 0;
  var startX = 0, startY = 0, baseX = 0, baseY = 0;

  function soft(v, limit) {
    // di bawah batas mengikuti penuh, di atasnya hanya sebagian kecil
    var a = Math.abs(v);
    if (a <= limit) return v;
    return (v < 0 ? -1 : 1) * (limit + (a - limit) * 0.15);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function render() {
    var H = strap.offsetHeight || 960;
    var theta = Math.atan2(x, H + y); // sudut tali
    var deg = (theta * 180) / Math.PI;
    var len = Math.sqrt(x * x + (H + y) * (H + y)) / H;
    swing.style.translate = x.toFixed(2) + "px " + y.toFixed(2) + "px";
    card.style.rotate = (-deg + clamp(vx * 0.008, -10, 10)).toFixed(2) + "deg";
    strap.style.transformOrigin = "50% 0";
    strap.style.transform = "rotate(" + (-deg).toFixed(3) + "deg) scaleY(" + len.toFixed(4) + ")";
  }

  function reset() {
    swing.style.translate = "";
    card.style.rotate = "";
    strap.style.transform = "";
    x = y = vx = vy = 0;
  }

  function frame(t) {
    var dt = last ? Math.min((t - last) / 1000, 0.032) : 0.016;
    last = t;
    if (dragging) {
      var nx = x + (tx - x) * 0.35;
      var ny = y + (ty - y) * 0.35;
      vx = (nx - x) / dt;
      vy = (ny - y) / dt;
      x = nx;
      y = ny;
    } else {
      vx += (-K * x - C * vx) * dt;
      vy += (-K * y - C * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      if (Math.abs(x) < 0.2 && Math.abs(y) < 0.2 && Math.abs(vx) < 2 && Math.abs(vy) < 2) {
        reset();
        raf = 0;
        return;
      }
    }
    render();
    raf = requestAnimationFrame(frame);
  }

  function run() {
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  card.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true;
    // ayunan pembuka dihentikan saat kartu disentuh
    swing.style.animation = "none";
    swing.style.rotate = "0deg";
    startX = e.clientX;
    startY = e.clientY;
    baseX = x;
    baseY = y;
    tx = x;
    ty = y;
    hang.classList.add("is-drag");
    try { card.setPointerCapture(e.pointerId); } catch (err) {}
    run();
  });

  card.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    tx = soft(baseX + (e.clientX - startX), R);
    var dy = baseY + (e.clientY - startY);
    ty = dy < -UP ? -UP + (dy + UP) * 0.2 : soft(dy, R);
  });

  function release() {
    if (!dragging) return;
    dragging = false;
    hang.classList.remove("is-drag");
    run();
  }
  card.addEventListener("pointerup", release);
  card.addEventListener("pointercancel", release);
  card.addEventListener("lostpointercapture", release);
})();
