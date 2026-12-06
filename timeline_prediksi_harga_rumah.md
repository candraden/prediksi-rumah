# Timeline Pengerjaan: Sistem Prediksi Harga Rumah

Target selesai: 7 hari | Stack: HTML, CSS, JS, Python (Flask), SQLite

## Hari 1: Setup + Data

- Install Python, buat folder proyek + venv (PowerShell: `python -m venv venv` lalu `venv\Scripts\activate`)
- `pip install flask scikit-learn pandas joblib`
- Download dataset dari Kaggle, taruh di `data/rumah.csv`
- Cek isi data pakai pandas: kolom, data kosong, outlier
- **Output:** dataset terbaca di Python, fitur sudah dipilih

## Hari 2: Bersihin Data

- Hapus data kosong dan duplikat, samakan satuan harga
- Buang outlier (persentil 1 dan 99)
- Kelompokkan lokasi kalau terlalu banyak kategori
- **Output:** `rumah_bersih.csv`

## Hari 3: Model

- Tulis `train.py`: split 80/20, one-hot encoding lokasi
- Latih Linear Regression dan Random Forest
- Hitung MAE, RMSE, R² dan catat hasilnya untuk laporan
- Simpan model terbaik ke `model.pkl`
- **Output:** tabel perbandingan model

## Hari 4: Backend

- `app.py` Flask: endpoint `/api/predict`
- Buat tabel `riwayat_prediksi` di SQLite
- Endpoint `/api/riwayat`
- Tes pakai browser atau Postman
- **Output:** API jalan dan data masuk database

## Hari 5: Frontend

- `index.html`: form input + hasil prediksi (format Rupiah)
- `riwayat.html`: tabel riwayat
- CSS dasar, JS fetch ke API, validasi input
- **Output:** MVP lengkap (F1 sampai F5)

## Hari 6: Poles + Bonus

- Grafik Chart.js, halaman info model
- Tombol hapus riwayat
- Tes banyak kasus, perbaiki bug, rapikan UI
- **Output:** aplikasi stabil

## Hari 7: Laporan + Demo

- Tulis laporan (latar belakang, dataset, metode, hasil, kesimpulan)
- Buat slide
- Latihan demo 2 sampai 3 kali
- **Output:** siap presentasi

## Catatan

Kalau waktu mepet, potong hari 6. Yang wajib hanya sampai hari 5 plus laporan.
