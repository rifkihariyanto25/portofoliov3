/*
 * Objek 3D kecil di hero (Three.js 0.170.0, file lokal).
 * Aturan: hanya dimuat setelah halaman selesai, hanya di layar lebar yang kuat,
 * dan render berhenti saat hero tidak terlihat atau tab tidak aktif.
 * Jika syarat tidak terpenuhi, yang tampil hanya gambar statis di HTML.
 */
(function () {
  "use strict";

  var box = document.getElementById("hero-3d");
  var hero = document.getElementById("home");
  if (!box || !hero) return;

  var nav = navigator;
  var conn = nav.connection || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wide = window.matchMedia("(min-width: 1024px)");

  function allowed() {
    if (reduce.matches || !wide.matches) return false;
    if (conn.saveData) return false;
    if (nav.deviceMemory && nav.deviceMemory <= 4) return false;
    if (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) return false;
    return true;
  }

  function webglOk() {
    try {
      var c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (e) {
      return false;
    }
  }

  var state = null; // diisi setelah Three.js siap
  var loading = false;
  var heroVisible = false;

  function start() {
    if (loading || state || !allowed() || !webglOk()) return;
    loading = true;
    import("/assets/vendor/three.module.min.js?v=1")
      .then(function (THREE) {
        if (!allowed()) {
          loading = false;
          return;
        }
        build(THREE);
      })
      .catch(function () {
        loading = false;
      });
  }

  function build(THREE) {
    var size = box.clientWidth || 144;
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch (e) {
      loading = false;
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(size, size, false);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20);
    camera.position.z = 4.2;

    var mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        roughness: 0.55,
        metalness: 0,
        flatShading: true,
      }),
    );
    scene.add(mesh);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    var key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 4);
    scene.add(key);

    var mx = 0,
      my = 0,
      tx = 0,
      ty = 0,
      spin = 0,
      last = 0,
      raf = 0;

    function onMove(e) {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
    }
    window.addEventListener("pointermove", onMove, { passive: true });

    function frame(t) {
      raf = requestAnimationFrame(frame);
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      spin += dt * 0.35;
      tx += (my * 0.35 - tx) * 0.06;
      ty += (mx * 0.5 - ty) * 0.06;
      mesh.rotation.set(0.45 + tx, spin + ty, 0.15);
      renderer.render(scene, camera);
    }

    function run() {
      if (raf || !state) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    }
    function pause() {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
    function sync() {
      if (heroVisible && !document.hidden && allowed()) run();
      else pause();
    }

    function destroy() {
      pause();
      window.removeEventListener("pointermove", onMove);
      mesh.geometry.dispose();
      mesh.material.dispose();
      renderer.dispose();
      canvas.remove();
      box.classList.remove("is-live");
      state = null;
      loading = false;
    }

    state = { sync: sync, destroy: destroy };
    box.appendChild(canvas);
    renderer.render(scene, camera);
    box.classList.add("is-live");
    loading = false;
    sync();
  }

  function sync() {
    if (state) state.sync();
    else if (heroVisible) start();
  }

  function onPrefChange() {
    if (!allowed() && state) state.destroy();
    else sync();
  }
  if (reduce.addEventListener) {
    reduce.addEventListener("change", onPrefChange);
    wide.addEventListener("change", onPrefChange);
  }
  document.addEventListener("visibilitychange", sync);

  function init() {
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(
      function (entries) {
        heroVisible = entries[0].isIntersecting;
        sync();
      },
      { threshold: 0.05 },
    ).observe(hero);
  }

  function afterLoad() {
    var go = function () {
      init();
    };
    if ("requestIdleCallback" in window)
      requestIdleCallback(go, { timeout: 2000 });
    else setTimeout(go, 300);
  }
  if (document.readyState === "complete") afterLoad();
  else window.addEventListener("load", afterLoad, { once: true });
})();
