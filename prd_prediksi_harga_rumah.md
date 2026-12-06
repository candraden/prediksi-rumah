# PRD: Sistem Prediksi Harga Rumah

Mata Kuliah: Kecerdasan Buatan | Versi: 1.0 | Target Selesai: 7 hari

## 1. Ringkasan

Aplikasi web untuk memprediksi estimasi harga rumah berdasarkan fitur properti (luas tanah, luas bangunan, jumlah kamar, lokasi, dll). Prediksi dihasilkan oleh model machine learning regresi yang dilatih dari dataset harga rumah di Indonesia. Setiap prediksi disimpan sebagai riwayat dan bisa dilihat kembali beserta grafiknya.

## 2. Tujuan

- Membangun sistem AI end-to-end sederhana: data, model, API, antarmuka.
- Membandingkan minimal 2 algoritma regresi dan memilih yang terbaik berdasarkan metrik evaluasi.
- Menyelesaikan seluruh pengembangan dalam 7 hari.

## 3. Di Luar Cakupan

- Login dan manajemen akun pengguna.
- Deploy ke server publik (cukup berjalan di localhost).
- Prediksi berbasis gambar atau peta.
- Pembaruan model otomatis (retraining dari UI).

## 4. Pengguna

- **Pengguna umum:** calon pembeli atau penjual rumah yang ingin estimasi harga.
- **Dosen/penguji:** menilai alur AI, evaluasi model, dan kerapian aplikasi.

Tidak ada peran admin; aplikasi bersifat satu level akses.

## 5. Tech Stack

| Lapisan | Teknologi |
|---|---|
| Frontend | HTML, CSS, JavaScript (Chart.js untuk grafik) |
| Backend | Python, Flask |
| Machine Learning | scikit-learn, pandas, joblib |
| Database | SQLite (modul bawaan `sqlite3`) |

Instalasi: `pip install flask scikit-learn pandas joblib`

## 6. Dataset

- Sumber: Kaggle (cari "harga rumah Jabodetabek" atau "house price Indonesia").
- Fitur yang dipakai (menyesuaikan ketersediaan data): luas tanah (m²), luas bangunan (m²), jumlah kamar tidur, jumlah kamar mandi, lokasi (kota/kecamatan).
- Target: harga rumah (Rupiah).
- Pembersihan: hapus data kosong dan duplikat, buang outlier harga ekstrem (misal di luar persentil 1 dan 99), samakan satuan harga.

## 7. Fitur

### 7.1 Wajib (MVP)

| ID | Fitur | Deskripsi |
|---|---|---|
| F1 | Form prediksi | Pengguna mengisi fitur rumah lalu menekan tombol Prediksi. |
| F2 | Hasil prediksi | Menampilkan estimasi harga dalam format Rupiah dan rentang perkiraan (± MAE model). |
| F3 | Simpan riwayat | Setiap prediksi tersimpan di SQLite beserta input dan waktunya. |
| F4 | Halaman riwayat | Tabel daftar prediksi sebelumnya, urut terbaru. |
| F5 | Validasi input | Nilai harus angka positif dan dalam rentang wajar; pesan error jelas. |

### 7.2 Tambahan (jika waktu cukup)

| ID | Fitur | Deskripsi |
|---|---|---|
| F6 | Grafik | Chart.js: tren prediksi, atau perbandingan harga per lokasi. |
| F7 | Halaman info model | Menampilkan nama model terpilih, MAE, RMSE, dan R². |
| F8 | Hapus riwayat | Tombol hapus satu atau semua riwayat. |
| F9 | Ekspor CSV | Unduh riwayat prediksi. |

## 8. Pemodelan

1. **Preprocessing:** one-hot encoding untuk lokasi, scaling untuk model linear bila perlu.
2. **Pembagian data:** 80% latih, 20% uji (random_state tetap agar bisa direproduksi).
3. **Model yang dibandingkan:**
   - Linear Regression (baseline)
   - Random Forest Regressor
   - Opsional: Gradient Boosting
4. **Metrik evaluasi:** MAE, RMSE, R².
5. **Pemilihan:** model dengan R² tertinggi dan error terendah di data uji.
6. **Penyimpanan:** model beserta pipeline preprocessing disimpan dengan `joblib` (`model.pkl`).

**Target minimal:** R² di data uji ≥ 0,6. Jika di bawah itu, periksa kualitas data dan outlier sebelum mengganti algoritma.

## 9. Arsitektur dan Alur

```
[Browser: HTML/CSS/JS]
        |  fetch (JSON)
        v
[Flask API]  --->  [model.pkl (scikit-learn)]
        |
        v
[SQLite: riwayat_prediksi]
```

Alur prediksi:

1. Pengguna mengisi form lalu klik Prediksi.
2. JS memvalidasi input, lalu mengirim `POST /api/predict`.
3. Flask memuat model, menghasilkan prediksi, menyimpannya ke SQLite.
4. Flask mengembalikan hasil dalam JSON; JS menampilkannya.

## 10. Rancangan Database

Tabel `riwayat_prediksi`:

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | |
| luas_tanah | REAL | m² |
| luas_bangunan | REAL | m² |
| kamar_tidur | INTEGER | |
| kamar_mandi | INTEGER | |
| lokasi | TEXT | |
| harga_prediksi | REAL | Rupiah |
| model_dipakai | TEXT | misal "RandomForest" |
| created_at | TEXT | timestamp ISO |

## 11. Rancangan API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Halaman form prediksi |
| GET | `/riwayat` | Halaman riwayat |
| POST | `/api/predict` | Terima fitur rumah, kembalikan prediksi |
| GET | `/api/riwayat` | Daftar riwayat (JSON) |
| DELETE | `/api/riwayat/<id>` | Hapus satu riwayat (F8) |
| GET | `/api/model-info` | Metrik model (F7) |

Contoh request `POST /api/predict`:

```json
{
  "luas_tanah": 120,
  "luas_bangunan": 90,
  "kamar_tidur": 3,
  "kamar_mandi": 2,
  "lokasi": "Bekasi"
}
```

Contoh respons:

```json
{
  "harga_prediksi": 850000000,
  "rentang_bawah": 790000000,
  "rentang_atas": 910000000,
  "model": "RandomForest"
}
```

## 12. Struktur Folder

```
prediksi-rumah/
├── app.py
├── train.py
├── model.pkl
├── data/
│   └── rumah.csv
├── database.db
├── templates/
│   ├── index.html
│   └── riwayat.html
└── static/
    ├── css/style.css
    └── js/app.js
```

## 13. Kebutuhan Non-Fungsional

- Waktu respons prediksi di bawah 2 detik.
- Tampilan responsif di layar laptop dan HP.
- Kode terpisah jelas: training (`train.py`) terpisah dari server (`app.py`).
- Semua teks antarmuka berbahasa Indonesia.

## 14. Jadwal 7 Hari

| Hari | Pekerjaan | Keluaran |
|---|---|---|
| 1 | Cari dataset, eksplorasi, cek data kosong dan outlier | Dataset terpilih |
| 2 | Preprocessing dan pembersihan data | `rumah.csv` bersih |
| 3 | Latih dan bandingkan model, evaluasi | `train.py`, `model.pkl`, tabel metrik |
| 4 | Backend Flask, endpoint predict, tabel SQLite | API berjalan |
| 5 | Frontend: form, hasil prediksi, halaman riwayat | UI MVP |
| 6 | Grafik, info model, validasi, uji coba, perbaikan bug | Aplikasi stabil |
| 7 | Laporan, slide, latihan demo | Dokumen akhir |

## 15. Kriteria Selesai

- Pengguna bisa memasukkan data rumah dan mendapat estimasi harga.
- Prediksi tersimpan dan tampil di halaman riwayat.
- Ada perbandingan minimal 2 model beserta metrik evaluasinya.
- Aplikasi berjalan lokal tanpa error dengan `python app.py`.
- Laporan dan slide siap untuk demo.

## 16. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Dataset kotor (harga aneh, satuan beda) | Akurasi rendah | Sisakan hari 1-2 khusus pembersihan |
| R² rendah | Hasil kurang meyakinkan | Buang outlier, tambah fitur, coba Random Forest |
| Lokasi terlalu banyak kategori | Model berat dan overfit | Kelompokkan lokasi ke kota atau kecamatan utama |
| Waktu mepet | MVP tidak selesai | Kerjakan F1-F5 dulu, F6-F9 hanya bonus |
