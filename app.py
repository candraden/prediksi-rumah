import csv
import io
import json
import os
import sqlite3
from datetime import datetime

import joblib
import pandas as pd
from flask import Flask, Response, jsonify, render_template, request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "database.db")
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")
INFO_PATH = os.path.join(BASE_DIR, "model_info.json")

app = Flask(__name__)

# ====== LOAD MODEL (sekali saat server start) ======
model = joblib.load(MODEL_PATH)
with open(INFO_PATH, encoding="utf-8") as f:
    model_info = json.load(f)

DAFTAR_LOKASI = model_info["daftar_lokasi"]
NAMA_MODEL = model_info["model_terbaik"]
ERROR_PERSEN = model_info["metrik"]["error_persen_median"]

# Batas validasi input
BATAS = {
    "luas_tanah": (20, 2000),
    "luas_bangunan": (20, 1500),
    "kamar_tidur": (1, 10),
    "kamar_mandi": (1, 10),
}
LABEL = {
    "luas_tanah": "Luas tanah",
    "luas_bangunan": "Luas bangunan",
    "kamar_tidur": "Kamar tidur",
    "kamar_mandi": "Kamar mandi",
}


# ====== DATABASE ======
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS riwayat_prediksi (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                luas_tanah REAL NOT NULL,
                luas_bangunan REAL NOT NULL,
                kamar_tidur INTEGER NOT NULL,
                kamar_mandi INTEGER NOT NULL,
                lokasi TEXT NOT NULL,
                harga_prediksi REAL NOT NULL,
                model_dipakai TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


# ====== VALIDASI ======
def validasi(data):
    """Return (nilai_bersih, daftar_error)."""
    errors = {}
    bersih = {}

    for kolom, (minimum, maksimum) in BATAS.items():
        mentah = data.get(kolom)
        try:
            nilai = float(mentah)
        except (TypeError, ValueError):
            errors[kolom] = f"{LABEL[kolom]} harus berupa angka"
            continue
        if not (minimum <= nilai <= maksimum):
            errors[kolom] = f"{LABEL[kolom]} harus antara {minimum} dan {maksimum}"
            continue
        bersih[kolom] = int(nilai) if kolom.startswith("kamar") else nilai

    lokasi = data.get("lokasi")
    if lokasi not in DAFTAR_LOKASI:
        errors["lokasi"] = "Lokasi tidak valid"
    else:
        bersih["lokasi"] = lokasi

    return bersih, errors


# ====== HALAMAN ======
@app.route("/")
def halaman_form():
    return render_template("index.html")


@app.route("/riwayat")
def halaman_riwayat():
    return render_template("riwayat.html")


@app.route("/info-model")
def halaman_info_model():
    return render_template("info_model.html")


# ====== API ======
@app.route("/api/predict", methods=["POST"])
def api_predict():
    data = request.get_json(silent=True) or {}
    bersih, errors = validasi(data)
    if errors:
        return jsonify({"error": "Input tidak valid", "detail": errors}), 400

    fitur = pd.DataFrame([bersih])[model_info["fitur"]]
    prediksi = float(model.predict(fitur)[0])
    prediksi = round(prediksi, -6)  # bulatkan ke jutaan
    bawah = round(prediksi * (1 - ERROR_PERSEN), -6)
    atas = round(prediksi * (1 + ERROR_PERSEN), -6)

    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO riwayat_prediksi
            (luas_tanah, luas_bangunan, kamar_tidur, kamar_mandi, lokasi,
             harga_prediksi, model_dipakai, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                bersih["luas_tanah"], bersih["luas_bangunan"],
                bersih["kamar_tidur"], bersih["kamar_mandi"], bersih["lokasi"],
                prediksi, NAMA_MODEL, datetime.now().isoformat(timespec="seconds"),
            ),
        )
        new_id = cur.lastrowid

    return jsonify({
        "id": new_id,
        "harga_prediksi": prediksi,
        "rentang_bawah": bawah,
        "rentang_atas": atas,
        "model": NAMA_MODEL,
    })


@app.route("/api/riwayat", methods=["GET"])
def api_riwayat():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM riwayat_prediksi ORDER BY id DESC"
        ).fetchall()
    return jsonify([dict(r) for r in rows])


@app.route("/api/riwayat/export", methods=["GET"])
def api_export_csv():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM riwayat_prediksi ORDER BY id DESC"
        ).fetchall()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow([
        "id", "waktu", "lokasi", "luas_tanah_m2", "luas_bangunan_m2",
        "kamar_tidur", "kamar_mandi", "harga_prediksi_rp", "model",
    ])
    for r in rows:
        writer.writerow([
            r["id"], r["created_at"], r["lokasi"], r["luas_tanah"],
            r["luas_bangunan"], r["kamar_tidur"], r["kamar_mandi"],
            int(r["harga_prediksi"]), r["model_dipakai"],
        ])

    # utf-8-sig supaya Excel membaca teks dengan benar
    data = buf.getvalue().encode("utf-8-sig")
    return Response(
        data,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=riwayat_prediksi.csv"},
    )


@app.route("/api/riwayat/<int:item_id>", methods=["DELETE"])
def api_hapus_satu(item_id):
    with get_db() as conn:
        cur = conn.execute("DELETE FROM riwayat_prediksi WHERE id = ?", (item_id,))
    if cur.rowcount == 0:
        return jsonify({"error": "Data tidak ditemukan"}), 404
    return jsonify({"ok": True})


@app.route("/api/riwayat", methods=["DELETE"])
def api_hapus_semua():
    with get_db() as conn:
        conn.execute("DELETE FROM riwayat_prediksi")
    return jsonify({"ok": True})


@app.route("/api/model-info", methods=["GET"])
def api_model_info():
    return jsonify(model_info)


if __name__ == "__main__":
    init_db()
    app.run(debug=True)