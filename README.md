# RumahKu AI: Sistem Prediksi Harga Rumah

Aplikasi web untuk memprediksi estimasi harga rumah di Jabodetabek berdasarkan luas tanah, luas bangunan, jumlah kamar, dan lokasi. Prediksi dihasilkan oleh model machine learning regresi (supervised learning), disimpan sebagai riwayat, dan bisa dilihat kembali lengkap dengan grafik.

Proyek mata kuliah **Kecerdasan Buatan**.

## Fitur

| Fitur | Keterangan |
|---|---|
| Form prediksi | Input luas tanah, luas bangunan, kamar tidur, kamar mandi, dan lokasi |
| Hasil prediksi | Estimasi harga dalam Rupiah, rentang perkiraan, dan error median model |
| Validasi input | Validasi di browser dan di server dengan pesan error per field |
| Riwayat | Semua prediksi tersimpan di SQLite, urut dari yang terbaru |
| Grafik | Rata-rata estimasi per lokasi (Chart.js) |
| Info Model | Metrik evaluasi (R², MAE, RMSE, error median) dan perbandingan model |
| Hapus riwayat | Hapus satu atau semua, dengan dialog konfirmasi |
| Ekspor CSV | Unduh riwayat prediksi, bisa dibuka di Excel |

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Frontend | HTML, CSS, JavaScript, Chart.js |
| Backend | Python, Flask |
| Machine Learning | scikit-learn, pandas, joblib |
| Database | SQLite |

## Struktur Folder

```
prediksi-rumah/
├── app.py                  # server Flask + API
├── cek_data.py             # eksplorasi awal dataset
├── bersihin_data.py        # pembersihan data
├── train.py                # latih dan bandingkan model
├── model.pkl               # model terbaik (hasil train.py)
├── model_info.json         # metrik model + daftar lokasi (hasil train.py)
├── database.db             # SQLite, dibuat otomatis saat server jalan
├── data/
│   ├── rumah.csv           # dataset mentah
│   └── rumah_bersih.csv    # dataset hasil pembersihan
├── templates/
│   ├── base.html
│   ├── index.html          # form prediksi
│   ├── riwayat.html
│   └── info_model.html
└── static/
    ├── css/style.css
    └── js/
        ├── app.js
        └── vendor/chart.umd.js
```

## Instalasi

Butuh Python 3.10 atau lebih baru. Perintah di bawah untuk Windows (PowerShell).

```powershell
cd C:\xampp\htdocs\prediksi-rumah
python -m venv venv
venv\Scripts\activate
pip install flask scikit-learn pandas joblib
```

Jika `activate` ditolak, jalankan sekali:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Dataset

Dataset berisi listing rumah di Jabodetabek hasil scraping (3.553 baris, 27 kolom). Taruh file CSV di `data/rumah.csv`.

Kolom yang dipakai:

| Kolom asli | Nama di proyek |
|---|---|
| `price_in_rp` | `harga` (target) |
| `land_size_m2` | `luas_tanah` |
| `building_size_m2` | `luas_bangunan` |
| `bedrooms` | `kamar_tidur` |
| `bathrooms` | `kamar_mandi` |
| `city` | `lokasi` |

## Cara Menjalankan

Jalankan berurutan dari folder proyek (venv aktif).

**1. Cek data (opsional)**

```powershell
python cek_data.py
```

**2. Bersihkan data**

```powershell
python bersihin_data.py
```

Tahapan pembersihan:

1. Pilih 6 kolom dan ganti namanya
2. Hapus data kosong dan duplikat
3. Rapikan teks lokasi
4. Filter nilai tidak masuk akal (kamar 1 sampai 10, luas minimal 20 m²)
5. Buang outlier harga, luas tanah, dan luas bangunan (persentil 1 dan 99)
6. Gabungkan lokasi dengan data sangat sedikit
7. Simpan ke `data/rumah_bersih.csv`

**3. Latih model**

```powershell
python train.py
```

Menghasilkan `model.pkl` dan `model_info.json`.

**4. Jalankan aplikasi**

```powershell
python app.py
```

Buka `http://localhost:5000`. Flask berjalan sendiri, jadi Apache XAMPP tidak perlu dinyalakan.

## Model

Pendekatan: **supervised learning, regresi** (target berupa angka harga).

- Data dibagi 80% latih dan 20% uji (`random_state=42`)
- Lokasi di-encode dengan one-hot encoding
- Harga di-log (`log1p`) sebelum dilatih lalu dikembalikan ke Rupiah, karena sebaran harga miring
- Khusus Linear Regression, fitur luas juga di-log (model log-log)
- Model terbaik dipilih berdasarkan R² tertinggi di data uji

Hasil evaluasi pada data uji:

| Model | R² | MAE | RMSE | Error median |
|---|---|---|---|---|
| Linear Regression (terpilih) | 0,788 | Rp 973,7 jt | Rp 2,34 M | 19,6% |
| Random Forest | 0,753 | Rp 999,4 jt | Rp 2,52 M | 17,7% |
| Gradient Boosting | 0,746 | Rp 1,01 M | Rp 2,56 M | 18,8% |

MAE terlihat besar karena didominasi rumah berharga tinggi. Angka yang lebih mewakili adalah error median: prediksi rata-rata meleset sekitar 18 sampai 20%.

## API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Halaman form prediksi |
| GET | `/riwayat` | Halaman riwayat |
| GET | `/info-model` | Halaman info model |
| POST | `/api/predict` | Prediksi harga dan simpan ke riwayat |
| GET | `/api/riwayat` | Daftar riwayat (JSON) |
| GET | `/api/riwayat/export` | Unduh riwayat sebagai CSV |
| DELETE | `/api/riwayat/<id>` | Hapus satu riwayat |
| DELETE | `/api/riwayat` | Hapus semua riwayat |
| GET | `/api/model-info` | Metrik dan daftar lokasi model |

Contoh request:

```powershell
$body = '{"luas_tanah":120,"luas_bangunan":90,"kamar_tidur":3,"kamar_mandi":2,"lokasi":"Bekasi"}'
Invoke-RestMethod -Uri http://localhost:5000/api/predict -Method Post -ContentType "application/json" -Body $body
```

Contoh respons:

```json
{
  "id": 1,
  "harga_prediksi": 1130000000.0,
  "rentang_bawah": 908000000.0,
  "rentang_atas": 1352000000.0,
  "model": "LinearRegression"
}
```

Batas validasi input:

| Field | Rentang |
|---|---|
| `luas_tanah` | 20 sampai 2000 m² |
| `luas_bangunan` | 20 sampai 1500 m² |
| `kamar_tidur` | 1 sampai 10 |
| `kamar_mandi` | 1 sampai 10 |
| `lokasi` | salah satu dari daftar lokasi di `model_info.json` |

## Keterbatasan

- Model hanya dilatih dari data listing (harga tawar, bukan harga transaksi), jadi estimasi cenderung mengikuti harga pasar yang diiklankan.
- Fitur terbatas pada luas, jumlah kamar, dan kota. Faktor seperti kondisi bangunan, sertifikat, dan kedekatan fasilitas tidak dipakai.
- Kombinasi input yang tidak realistis (misalnya bangunan 20 m² dengan 4 kamar tidur) tetap menghasilkan prediksi.
- Rentang harga hanya perkiraan berdasarkan error median, bukan interval kepercayaan statistik.
- Berjalan di localhost dan belum disiapkan untuk deployment.

## Troubleshooting

| Masalah | Solusi |
|---|---|
| `FileNotFoundError: data/rumah.csv` | Pastikan dataset ada di folder `data` dengan nama `rumah.csv` |
| `UnicodeDecodeError ... 0xff` | File template tersimpan sebagai UTF-16. Simpan ulang sebagai UTF-8 |
| `model.pkl` tidak ditemukan | Jalankan `python train.py` dulu |
| Halaman tidak terbuka lewat `localhost/prediksi-rumah` | Buka `http://localhost:5000`, bukan lewat Apache |

## Pembuat

Deni, mata kuliah Kecerdasan Buatan.



















bersama claude