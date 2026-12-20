// Animasi muncul saat scroll, memakai IntersectionObserver.
// Menggantikan library AOS di index.html. Atribut data-aos yang sudah ada
// (termasuk pada kartu proyek yang dirender dari Supabase) tetap dipakai,
// jadi HTML dan portfolio-dynamic.js tidak perlu diubah.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );

  function watch(el) {
    if (el.__reveal) return;
    el.__reveal = true;
    var delay = parseInt(el.getAttribute("data-aos-delay") || "0", 10);
    // Jeda dipersingkat supaya kartu terakhir tidak menunggu terlalu lama.
    el.style.setProperty("--reveal-delay", Math.min(delay * 0.5, 240) + "ms");
    observer.observe(el);
  }

  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.hasAttribute("data-aos")) watch(node);
    node.querySelectorAll("[data-aos]").forEach(watch);
  }

  // Kelas ini baru dipasang setelah skrip jalan. Tanpa JavaScript,
  // konten tetap terlihat.
  root.classList.add("reveal-ready");
  scan(document.body);

  // Kartu proyek dirender belakangan oleh portfolio-dynamic.js.
  new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      m.addedNodes.forEach(scan);
    });
  }).observe(document.body, { childList: true, subtree: true });
})();
