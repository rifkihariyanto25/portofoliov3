# Portofolio Rifki Aditya Hariyanto

Situs portofolio pribadi: https://rifkihariyanto.my.id/

Situs satu halaman (hero, tentang, proyek, pengalaman, pendidikan, keahlian, kontak) plus halaman semua proyek. Isi mengikuti CV, tersedia dalam bahasa Indonesia dan Inggris. Dibangun tanpa framework: HTML, Tailwind CSS, dan JavaScript biasa. Kartu proyek diambil dari Supabase.

## Fitur

- Responsif untuk HP, tablet, dan desktop.
- Dua bahasa (ID | EN): tombol di navbar, pilihan disimpan di `localStorage`, bahasa awal mengikuti bahasa browser. Judul halaman dan meta ikut berganti.
- Kartu proyek dinamis dari Supabase, dengan filter kategori (halaman `projects.html`).
- Animasi scroll dengan `IntersectionObserver` (`reveal.js`), hanya memakai `transform` dan `opacity`, dan mati saat `prefers-reduced-motion` aktif.
- Kartu ID di hero yang berayun pelan, dan efek tilt halus pada kartu keahlian dan proyek (CSS saja).
- SEO: meta, Open Graph, Twitter Card, JSON-LD (Person dan WebSite), `sitemap.xml`, `robots.txt`.
- Panel admin untuk mengelola proyek (`admin.html`).

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Tampilan | HTML, Tailwind CSS 3.4, `assets/css/index-theme.css` untuk tema |
| Skrip | JavaScript biasa, tanpa framework |
| Data proyek | Supabase (tabel `portfolios`) |
| Hosting | Netlify (situs statis, tanpa build di server) |
| Font dan ikon | Inter, Font Awesome (dari CDN) |

## Menjalankan di komputer

Situs ini statis, jadi cukup disajikan lewat server lokal.

```bash
git clone https://github.com/rifkihariyanto25/portofoliov3.git
cd portofoliov3
npm install            # hanya untuk Tailwind
python3 -m http.server 8000
```

Buka http://localhost:8000. Kartu proyek butuh koneksi internet karena datanya dari Supabase.

### Mengubah gaya (Tailwind)

Netlify tidak menjalankan build, jadi file hasil build harus ikut di-commit.

```bash
npm run build:css      # sekali build
npm run watch:css      # otomatis saat file berubah
```

Setelah `assets/css/tailwind-output.css` atau file aset lain berubah, naikkan nomor `?v=` pada tautan di `index.html` dan `projects.html`. Folder `/assets/*` di-cache 1 tahun (lihat `netlify.toml`), jadi tanpa nomor baru, pengunjung bisa tetap melihat versi lama.

## Struktur folder

```
portofoliov3/
├── index.html              # Halaman utama
├── projects.html           # Semua proyek (dari Supabase, dengan filter)
├── admin.html              # Panel admin proyek
├── assets/
│   ├── css/
│   │   ├── tailwind-input.css      # Sumber Tailwind
│   │   ├── tailwind-output.css     # Hasil build (di-commit)
│   │   ├── index-theme.css         # Tema biru, hover, animasi, kartu ID
│   │   ├── main.css, slider.css    # Gaya lama yang masih dipakai halaman tertentu
│   │   └── modern.css              # Tidak dipakai
│   ├── js/
│   │   ├── i18n.js                 # Pergantian bahasa ID | EN
│   │   ├── reveal.js               # Animasi scroll
│   │   ├── main.js                 # Navbar, menu HP, teks mengetik
│   │   ├── slider.js               # Slider logo teknologi
│   │   ├── portfolio-dynamic.js    # Memuat kartu proyek dari Supabase
│   │   ├── supabase-config.js      # Konfigurasi Supabase
│   │   └── hero-3d.js              # Tidak dipakai lagi (boleh dihapus)
│   ├── i18n/
│   │   ├── id.json                 # Teks bahasa Indonesia
│   │   └── en.json                 # Teks bahasa Inggris
│   ├── vendor/                     # Three.js, tidak dipakai lagi (boleh dihapus)
│   └── *.webp, *.png, *.jpg        # Foto, logo, favicon, gambar OG
├── .github/workflows/
│   └── supabase-keepalive.yml      # Menjaga Supabase tidak di-pause
├── netlify.toml            # Header dan cache
├── _redirects              # Aturan redirect Netlify
├── robots.txt, sitemap.xml # SEO
├── google85d2c4d9abf80376.html  # Verifikasi Google Search Console
├── tailwind.config.js
└── package.json
```

## Menambah atau mengubah teks

Teks tetap di halaman diberi atribut `data-i18n="kunci"` di HTML. Isinya ada di `assets/i18n/id.json` dan `assets/i18n/en.json`. HTML sendiri memuat teks bahasa Indonesia sebagai acuan SEO.

1. Ubah teks di kedua file JSON dengan kunci yang sama.
2. Naikkan `I18N_VERSION` di `assets/js/i18n.js` dan nomor `?v=` pada `i18n.js` di HTML.

Teks yang dibuat oleh `portfolio-dynamic.js` (misalnya "Memuat portfolio...", nama kategori, tanggal) belum ikut berganti bahasa.

## Data proyek (Supabase)

Kartu proyek dibaca dari tabel `portfolios` dengan kolom `title`, `description`, `category` (dipisah koma), `date`, dan `icon` (kelas Font Awesome). Proyek ditambah atau diubah lewat `admin.html` atau langsung di dasbor Supabase. URL dan kunci publik (anon) ada di `assets/js/supabase-config.js`.

### Supaya Supabase tidak di-pause

Proyek Supabase paket gratis di-pause setelah 7 hari tanpa aktivitas. Workflow `.github/workflows/supabase-keepalive.yml` membaca satu baris dari `portfolios` setiap 3 hari. Pasang dua secret di Settings, Secrets and variables, Actions: `SUPABASE_URL` dan `SUPABASE_ANON_KEY`. Setelah itu jalankan workflow sekali dari tab Actions, hasil yang benar adalah `HTTP 200`.

## Deploy (Netlify)

1. Hubungkan repositori ini ke Netlify.
2. Build command kosong, publish directory `.` (sudah diatur di `netlify.toml`).
3. Setiap push ke `main` otomatis di-deploy.
4. Domain utama: `rifkihariyanto.my.id`.

## Setelah mengganti domain atau isi

- Perbarui `canonical`, `og:url`, `og:image`, dan JSON-LD di `index.html` dan `projects.html`, serta `sitemap.xml` dan baris `Sitemap` di `robots.txt`.
- Di Google Search Console, verifikasi properti domain dan kirim ulang `sitemap.xml`.

## Lisensi

ISC (lihat `package.json`). Foto, logo, dan isi CV adalah milik Rifki Aditya Hariyanto.
