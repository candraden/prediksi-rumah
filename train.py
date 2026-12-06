import json
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder

# ====== 1. BACA DATA BERSIH ======
df = pd.read_csv("data/rumah_bersih.csv")
FITUR_ANGKA = ["luas_tanah", "luas_bangunan", "kamar_tidur", "kamar_mandi"]
FITUR_KATEGORI = ["lokasi"]
X = df[FITUR_ANGKA + FITUR_KATEGORI]
y = df["harga"]
print("Jumlah data:", len(df))

# ====== 2. SPLIT 80/20 ======
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# ====== 3. PREPROCESSING ======
def buat_pipeline(model, log_fitur=False):
    # log_fitur=True khusus Linear Regression: luas di-log supaya
    # prediksi tidak meledak untuk rumah dengan luas ekstrem
    if log_fitur:
        angka = FunctionTransformer(np.log1p)
    else:
        angka = "passthrough"
    prep = ColumnTransformer([
        ("angka", angka, FITUR_ANGKA),
        ("lokasi", OneHotEncoder(handle_unknown="ignore"), FITUR_KATEGORI),
    ])
    pipe = Pipeline([("prep", prep), ("model", model)])
    # harga di-log supaya sebaran miring (skewed) lebih stabil
    return TransformedTargetRegressor(
        regressor=pipe, func=np.log1p, inverse_func=np.expm1
    )

kandidat = {
    "LinearRegression": LinearRegression(),
    "RandomForest": RandomForestRegressor(
        n_estimators=300, min_samples_leaf=2, random_state=42, n_jobs=-1
    ),
    "GradientBoosting": GradientBoostingRegressor(random_state=42),
}

# ====== 4. LATIH & EVALUASI ======
hasil = {}
model_jadi = {}
for nama, model in kandidat.items():
    m = buat_pipeline(model, log_fitur=(nama == "LinearRegression"))
    m.fit(X_latih, y_latih)
    pred = m.predict(X_uji)
    mae = mean_absolute_error(y_uji, pred)
    rmse = float(np.sqrt(mean_squared_error(y_uji, pred)))
    r2 = r2_score(y_uji, pred)
    ape_median = float(np.median(np.abs(pred - y_uji) / y_uji))
    hasil[nama] = {
        "mae": float(mae),
        "rmse": rmse,
        "r2": float(r2),
        "error_persen_median": ape_median,
    }
    model_jadi[nama] = m

print("\n=== PERBANDINGAN MODEL (data uji) ===")
print(f"{'Model':<18}{'MAE (Rp)':>18}{'RMSE (Rp)':>18}{'R2':>8}{'Err median':>12}")
for nama, h in hasil.items():
    print(f"{nama:<18}{h['mae']:>18,.0f}{h['rmse']:>18,.0f}{h['r2']:>8.3f}{h['error_persen_median']:>11.1%}")

# ====== 5. PILIH TERBAIK (R2 tertinggi) ======
terbaik = max(hasil, key=lambda n: hasil[n]["r2"])
print("\nModel terbaik:", terbaik)

# ====== 6. SIMPAN ======
joblib.dump(model_jadi[terbaik], "model.pkl")
info = {
    "model_terbaik": terbaik,
    "metrik": hasil[terbaik],
    "perbandingan": hasil,
    "daftar_lokasi": sorted(df["lokasi"].unique().tolist()),
    "jumlah_data": int(len(df)),
    "fitur": FITUR_ANGKA + FITUR_KATEGORI,
}
with open("model_info.json", "w", encoding="utf-8") as f:
    json.dump(info, f, ensure_ascii=False, indent=2)

print("Tersimpan: model.pkl dan model_info.json")