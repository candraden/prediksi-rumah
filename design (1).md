# design.md: RumahKu AI

Design system untuk aplikasi prediksi harga rumah (Flask + HTML/CSS/JS). Mengacu pada hasil desain Stitch (4 slide). Gaya: premium, hangat, tenang, banyak whitespace, kartu putih di atas latar krem, aksen perunggu.

---

## 1. Prinsip Desain

- Perunggu untuk aksi utama dan sorotan nilai (harga, tab aktif).
- Hitam untuk tombol pil sekunder dan tombol ikon aksi.
- Kartu putih di atas latar krem hangat.
- Tanpa warna neon atau jenuh. Kontras minimal AA.
- Padding layar konsisten 16px. Grid dasar 4px.
- Semua teks antarmuka berbahasa Indonesia.

Proporsi permukaan: latar 60%, kartu putih 22%, beige 8%, perunggu 6%, hitam 4%.

---

## 2. Design Tokens

### 2.1 Warna

| Token | Hex | Pemakaian |
|---|---|---|
| `--primary` | `#9A6B3F` | CTA utama, harga, tab aktif, chip aktif |
| `--primary-hover` | `#7F562F` | Hover / pressed tombol utama |
| `--primary-soft` | `#EFE6DA` | Latar chip, badge, ikon aktif |
| `--secondary` | `#1A1A1A` | Tombol pil sekunder, tombol ikon aksi, toast |
| `--background` | `#F6F4F0` | Latar utama layar |
| `--surface` | `#FFFFFF` | Kartu, input, bottom bar |
| `--text-primary` | `#1F1F1F` | Judul, angka, isi utama |
| `--text-secondary` | `#6B6B6B` | Subjudul, label, metadata |
| `--border` | `#E6E1DA` | Pembatas halus, tepi input |
| `--success` | `#3E7C59` | Status sukses, badge akurasi |
| `--warning` | `#C98A2B` | Peringatan |
| `--error` | `#B64040` | Galat, tombol hapus |
| `--info` | `#4A6F8A` | Informasi |

### 2.2 Tipografi

| Peran | Font | Fallback |
|---|---|---|
| Headline | Playfair Display (400, 500, 600) | Georgia, serif |
| UI / Body | Inter (400, 500, 600, 700) | system-ui, sans-serif |

Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
```

Skala tipografi (ukuran / line-height):

| Gaya | Ukuran | Font & berat | Contoh |
|---|---|---|---|
| Display | 36 / 44 | Playfair 400 | Perkirakan Rumah Impian |
| H1 | 28 / 36 | Playfair 400 | Hasil Estimasi Properti |
| H2 | 22 / 30 | Playfair 400 | Riwayat Prediksi Terbaru |
| H3 | 18 / 26 | Inter 600 | Spesifikasi Bangunan |
| Body | 16 / 24 | Inter 400 | Masukkan luas tanah, bangunan, dan lokasi |
| Body Small | 14 / 20 | Inter 400 | Rentang wajar pasar |
| Caption | 12 / 16 | Inter 400 | Diperbarui hari ini |
| Button | 16 | Inter 600 | Prediksi Harga |
| Harga (sorotan) | 28 | Inter 600, `tabular-nums`, warna `--primary` | Rp 850.000.000 |

Aturan: satu kata kunci di headline boleh diberi warna perunggu (contoh: "Estimasi Harga **Rumah** Anda"). Semua angka dan harga memakai `font-variant-numeric: tabular-nums`.

### 2.3 Spasi

Skala: `4, 8, 12, 16, 24, 32` px (grid dasar 4px). Padding layar 16px.

### 2.4 Radius

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--radius-chip` | 12px | Chip, stat tile |
| `--radius-input` | 14px | Input, dropdown, stepper |
| `--radius-card` | 20px | Kartu |
| `--radius-pill` | 999px | Tombol, badge, search bar |

### 2.5 Shadow

| Token | Nilai |
|---|---|
| `--shadow-soft` | `0 8px 24px rgba(31,31,31,0.05)` |
| `--shadow-card` | `0 12px 32px rgba(31,31,31,0.06)` |
| `--shadow-phone` | `0 24px 48px rgba(26,26,26,0.14)` |

### 2.6 CSS Variables (siap pakai)

```css
:root {
  --primary: #9A6B3F;
  --primary-hover: #7F562F;
  --primary-soft: #EFE6DA;
  --secondary: #1A1A1A;
  --background: #F6F4F0;
  --surface: #FFFFFF;
  --text-primary: #1F1F1F;
  --text-secondary: #6B6B6B;
  --border: #E6E1DA;
  --success: #3E7C59;
  --warning: #C98A2B;
  --error: #B64040;
  --info: #4A6F8A;

  --radius-chip: 12px;
  --radius-input: 14px;
  --radius-card: 20px;
  --radius-pill: 999px;

  --shadow-soft: 0 8px 24px rgba(31,31,31,0.05);
  --shadow-card: 0 12px 32px rgba(31,31,31,0.06);

  --font-serif: "Playfair Display", Georgia, serif;
  --font-sans: "Inter", system-ui, sans-serif;
}

body {
  background: var(--background);
  color: var(--text-primary);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}
```

### 2.7 Tailwind Config (jika pakai Tailwind CDN)

```js
tailwind.config = {
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#9A6B3F', hover: '#7F562F', soft: '#EFE6DA' },
        secondary: '#1A1A1A',
        background: '#F6F4F0',
        surface: '#FFFFFF',
        ink: { primary: '#1F1F1F', secondary: '#6B6B6B' },
        border: '#E6E1DA',
        semantic: { success: '#3E7C59', warning: '#C98A2B', error: '#B64040', info: '#4A6F8A' },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { chip: '12px', input: '14px', card: '20px', pill: '999px' },
      boxShadow: {
        soft: '0 8px 24px rgba(31,31,31,0.05)',
        card: '0 12px 32px rgba(31,31,31,0.06)',
      },
    },
  },
}
```

---

## 3. Ikonografi

- Gaya: garis tipis, 24px, stroke 1.5px, ujung bulat (`stroke-linecap="round"`, `stroke-linejoin="round"`).
- Ikon yang dipakai: beranda, cari, riwayat, notifikasi, grafik, lokasi, kamar tidur, kamar mandi, luas (m²), info, panah kanan, panah kembali, telepon.
- Warna default `--text-primary`; ikon aktif / sorotan `--primary`.
- Logo: outline rumah di kotak rounded hitam (`--secondary`) dengan titik perunggu di tengah. Wordmark "RumahKu **AI**" (Playfair, "AI" perunggu). Tagline: "Estimasi harga rumah, lebih pintar."

---

## 4. Komponen

### 4.1 Tombol

| Varian | Gaya |
|---|---|
| Primary | Latar `--primary`, teks putih, pill, ikon panah kanan, semibold |
| Secondary | Latar `--secondary`, teks putih, pill |
| Outline | Border `--border`, latar `--surface`, teks `--text-primary`, pill |
| Text link | Teks `--primary`, underline offset 4px |
| Icon button (putih) | Lingkaran 32-40px, latar putih, border `--border`, shadow soft |
| Icon button (aksi) | Lingkaran, latar `--secondary`, ikon putih |

Status tombol Primary:

| Status | Gaya |
|---|---|
| Default | `--primary` |
| Pressed / hover | `--primary-hover` |
| Disabled | Latar `--border`, teks `--text-secondary`, `cursor: not-allowed` |
| Loading | `--primary` opasitas 80%, spinner + teks "Memuat" |

### 4.2 Input dan Kontrol Form

- **Label:** 10-12px, `--text-secondary`, di atas input.
- **Text field:** radius 14px, border `--border`, latar `--background`.
- **Fokus:** border 1.5px `--primary`, latar `--surface`.
- **Number + unit:** angka semibold di kiri, suffix `m²` di kanan (`--text-secondary`).
- **Dropdown (lokasi):** teks di kiri, ikon chevron di kanan.
- **Stepper (kamar):** tombol bulat `−` (putih, border) dan `+` (hitam, teks putih), angka di tengah.
- **Search bar:** pill, ikon cari di kiri, ikon filter di kanan.
- **Galat:** border `--error`, latar `--error` 5%, pesan teks `--error` (contoh: "Luas bangunan wajib diisi minimal 20 m²").

### 4.3 Chip Kategori

Chip bulat 40px dengan label di bawah. Aktif: latar `--primary`, ikon putih, label `--primary` semibold. Tidak aktif: latar `--background`, border `--border`, label `--text-secondary`. Contoh: Semua, Rumah, Apartemen, Ruko.

### 4.4 Kartu

| Kartu | Isi |
|---|---|
| Kartu hasil prediksi | Badge "Hasil Prediksi" + badge model, label "Estimasi Harga Wajar", harga besar perunggu, rentang harga, badge akurasi hijau |
| Kartu properti / riwayat | Thumbnail rounded, tipe properti, nama, lokasi, waktu |
| Item riwayat | Nama lokasi, spesifikasi singkat (LT, LB, KT), harga perunggu di kanan, waktu |
| Stat tile | Angka semibold + label kecil (K. Tidur, K. Mandi, Luas Tanah), latar `--background`, radius 12px |

Kartu: latar `--surface`, radius 20px, border `--border` (60%), shadow soft.

### 4.5 Badge

- Badge info: latar `--primary-soft`, teks `--primary-hover`, pill (contoh: "Hasil Prediksi").
- Badge netral: latar `--background`, border `--border`, teks `--text-secondary` (contoh: "Model: Random Forest").
- Badge sukses: latar `--success`, teks putih (contoh: "Akurasi 94%").

### 4.6 Navigasi

- **Top app bar:** tombol kembali bulat (kiri), sapaan "Selamat Pagi, [Nama]" atau judul halaman di tengah, ikon notifikasi bulat (kanan).
- **Bottom tab bar (4 item):** Beranda, Prediksi, Riwayat, Info Model. Item aktif `--primary` (ikon stroke 1.8, label semibold); tidak aktif `--text-secondary`. Latar putih, border atas `--border`.

### 4.7 Umpan Balik dan Status

- **Toast:** pill hitam, titik status hijau, teks putih, aksi "Lihat" warna `--primary-soft`.
- **Modal konfirmasi:** judul "Hapus Riwayat Prediksi?", deskripsi `--text-secondary`, tombol "Batal" (outline) dan "Hapus" (`--error`).
- **Empty state:** ikon rumah di kotak `--primary-soft`, judul "Riwayat Masih Kosong", subteks ajakan prediksi pertama.
- **Skeleton loader:** batang rounded pill warna `--primary-soft` dan `--border`, lebar bervariasi.

### 4.8 Grafik

Bar chart nada perunggu: bar lama `--primary-soft`, bertingkat ke `--primary` untuk bulan terbaru; label bulan 9px, bulan aktif perunggu semibold. Implementasi dengan Chart.js memakai palet yang sama.

---

## 5. Layar Utama

### 5.1 Layar Pembuka
Foto rumah modern full-bleed dengan gradien gelap. Logo kecil di atas, headline serif putih "Perkirakan Harga **Rumah** Impianmu" (kata kunci `--primary-soft`), subteks putih 80%. Tombol "Mulai" (primary, panah) dan "Lihat Contoh" (text + ikon play).

### 5.2 Form Prediksi
Header sapaan + judul serif "Prediksi Harga". Satu kartu form: luas tanah, luas bangunan (m²), stepper kamar tidur dan kamar mandi, dropdown lokasi. Di bawahnya kartu info model (Random Forest, Akurasi). Tombol "Prediksi Harga" primary lebar penuh. Bottom tab bar (aktif: Prediksi).

### 5.3 Hasil dan Riwayat
Top bar "Hasil Estimasi". Kartu hasil besar "Rp 850 jt" + rentang + mini bar chart. Daftar "Riwayat Terbaru" berisi item riwayat. Bottom tab bar (aktif: Riwayat).

---

## 6. Pemetaan ke Fitur PRD

| Layar / komponen | Fitur PRD |
|---|---|
| Form prediksi + validasi galat | F1, F5 |
| Kartu hasil prediksi | F2 |
| Item riwayat + daftar | F3, F4 |
| Grafik bar perunggu | F6 |
| Tab Info Model | F7 |
| Modal hapus riwayat | F8 |

---

## 7. Catatan Implementasi

- Template Flask: taruh variabel CSS di `static/css/style.css`, load font di `templates/base.html`.
- Gambar dari Stitch (URL `googleusercontent`) hanya placeholder. Ganti dengan gambar lokal di `static/img/`.
- Format Rupiah di JS: `new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(nilai)`.
- Jaga konsistensi: jangan tambah warna di luar token di atas.
