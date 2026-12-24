// Dua bahasa (Indonesia dan Inggris) dengan kamus JSON, tanpa library.
//
// Cara pakai di HTML:
//   data-i18n="kunci"                 mengganti isi teks elemen
//   data-i18n-html="kunci"            mengganti isi HTML (untuk teks dengan <span>)
//   data-i18n-attr="alt:kunci"        mengganti atribut (alt, aria-label, title)
//
// Teks Indonesia di HTML adalah acuan dan cadangan: bila JSON gagal dimuat
// atau sebuah kunci tidak ada, teks yang sudah ada di halaman tidak diubah.
(function () {
  // Folder /assets/* di-cache setahun oleh netlify.toml. Naikkan angka ini
  // setiap kali id.json atau en.json diubah, supaya pengunjung lama
  // mengunduh versi baru.
  var I18N_VERSION = "5";

  var SUPPORTED = ["id", "en"];
  var STORAGE_KEY = "lang";
  var root = document.documentElement;
  var cache = {};
  var current = null;
  var requestId = 0;

  function stored() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.indexOf(v) !== -1 ? v : null;
    } catch (e) {
      return null;
    }
  }

  function save(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* mode privat: pilihan tidak disimpan, fitur tetap jalan */
    }
  }

  // Crawler (Googlebot dan sejenisnya) merender halaman dengan bahasa browser
  // Inggris. Supaya yang diindeks sama dengan HTML statis (Indonesia), crawler
  // tidak dialihkan otomatis. Pengunjung biasa tidak terpengaruh.
  function isCrawler() {
    return /bot|crawl|spider|slurp|lighthouse|pagespeed/i.test(
      navigator.userAgent || "",
    );
  }

  // Pilihan tersimpan lebih dulu, lalu bahasa browser. Tanpa lokasi/IP.
  function detect() {
    if (isCrawler()) return "id";
    var saved = stored();
    if (saved) return saved;
    var nav =
      (navigator.languages && navigator.languages[0]) ||
      navigator.language ||
      "";
    return String(nav).toLowerCase().indexOf("id") === 0 ? "id" : "en";
  }

  function load(lang) {
    if (cache[lang]) return Promise.resolve(cache[lang]);
    return fetch("./assets/i18n/" + lang + ".json?v=" + I18N_VERSION)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (dict) {
        cache[lang] = dict;
        return dict;
      });
  }

  function setMeta(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el && value) el.setAttribute(attr, value);
  }

  function apply(dict, lang) {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n")];
      if (typeof v === "string") el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n-html")];
      // Kamus ditulis sendiri dan dimuat dari situs ini, bukan dari pengguna.
      if (typeof v === "string") el.innerHTML = v;
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr")
        .split(";")
        .forEach(function (pair) {
          var i = pair.indexOf(":");
          if (i < 1) return;
          var v = dict[pair.slice(i + 1).trim()];
          if (typeof v === "string")
            el.setAttribute(pair.slice(0, i).trim(), v);
        });
    });

    // Halaman selain beranda menandai <html data-meta="nama">, sehingga
    // memakai kunci meta.nama.title dan seterusnya.
    var page = root.getAttribute("data-meta");
    var mp = page ? "meta." + page + "." : "meta.";
    if (dict[mp + "title"]) document.title = dict[mp + "title"];
    setMeta('meta[name="description"]', "content", dict[mp + "description"]);
    setMeta('meta[property="og:title"]', "content", dict[mp + "og_title"]);
    setMeta(
      'meta[property="og:description"]',
      "content",
      dict[mp + "description"],
    );
    setMeta('meta[name="twitter:title"]', "content", dict[mp + "og_title"]);
    setMeta(
      'meta[name="twitter:description"]',
      "content",
      dict[mp + "description"],
    );
    setMeta(
      'meta[property="og:locale"]',
      "content",
      lang === "en" ? "en_US" : "id_ID",
    );
  }

  function markButtons(lang) {
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.setAttribute(
        "aria-pressed",
        String(btn.getAttribute("data-lang") === lang),
      );
    });
  }

  function setLang(lang, persist) {
    if (SUPPORTED.indexOf(lang) === -1) return Promise.resolve();
    var id = ++requestId;
    return load(lang)
      .then(function (dict) {
        if (id !== requestId) return; // pilihan yang lebih baru sudah masuk
        apply(dict, lang);
        root.setAttribute("lang", lang);
        markButtons(lang);
        current = lang;
        if (persist) save(lang);
        window.dispatchEvent(
          new CustomEvent("i18n:change", { detail: { lang: lang } }),
        );
      })
      .catch(function (err) {
        console.warn("i18n: gagal memuat bahasa " + lang, err);
      });
  }

  function init() {
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-lang"), true);
      });
    });

    var lang = detect();
    if (lang === "id") {
      // HTML sudah berbahasa Indonesia: tidak perlu mengunduh apa pun.
      root.setAttribute("lang", "id");
      markButtons("id");
      current = "id";
    } else {
      setLang(lang, false);
    }
  }

  // Dipakai skrip lain (misalnya kartu proyek) bila nanti ingin dua bahasa.
  window.i18n = {
    get lang() {
      return current;
    },
    t: function (key) {
      var d = cache[current];
      return d && typeof d[key] === "string" ? d[key] : undefined;
    },
    setLang: function (lang) {
      return setLang(lang, true);
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
