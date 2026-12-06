import pandas as pd

# ====== 1. BACA DATA ======
df = pd.read_csv("data/rumah.csv")
print("Data awal:", df.shape)

print("\n=== ISI KOLOM city ===")
print(df["city"].value_counts())
print("\n=== ISI KOLOM property_type ===")
print(df["property_type"].value_counts(dropna=False))

# ====== 2. PILIH & RENAME KOLOM (sesuai PRD) ======
df = df[["price_in_rp", "land_size_m2", "building_size_m2",
         "bedrooms", "bathrooms", "city"]].copy()
df.columns = ["harga", "luas_tanah", "luas_bangunan",
              "kamar_tidur", "kamar_mandi", "lokasi"]

# ====== 3. HAPUS KOSONG & DUPLIKAT ======
df = df.dropna()
df = df.drop_duplicates()
print("\nSetelah hapus kosong & duplikat:", df.shape)

# ====== 4. RAPIKAN TEKS LOKASI ======
df["lokasi"] = df["lokasi"].astype(str).str.strip().str.title()

# ====== 5. FILTER NILAI TIDAK MASUK AKAL ======
df = df[
    (df["kamar_tidur"].between(1, 10)) &
    (df["kamar_mandi"].between(1, 10)) &
    (df["luas_tanah"] >= 20) &
    (df["luas_bangunan"] >= 20)
]
print("Setelah filter logika:", df.shape)

# ====== 6. BUANG OUTLIER (persentil 1 dan 99) ======
for kolom in ["harga", "luas_tanah", "luas_bangunan"]:
    batas_bawah = df[kolom].quantile(0.01)
    batas_atas = df[kolom].quantile(0.99)
    df = df[df[kolom].between(batas_bawah, batas_atas)]
print("Setelah buang outlier:", df.shape)

# ====== 7. KELOMPOKKAN LOKASI JARANG ======
MIN_DATA = 10
jumlah = df["lokasi"].value_counts()
lokasi_jarang = jumlah[jumlah < MIN_DATA].index
df["lokasi"] = df["lokasi"].replace(list(lokasi_jarang), "Lainnya")

# ====== 8. SIMPAN ======
df.to_csv("data/rumah_bersih.csv", index=False)

print("\n=== HASIL AKHIR ===")
print(df.shape)
print(df["lokasi"].value_counts())
print(df.describe())
print("\nTersimpan di data/rumah_bersih.csv")