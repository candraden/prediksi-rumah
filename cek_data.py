import pandas as pd

df = pd.read_csv("data/rumah.csv")

print("=== UKURAN ===")
print(df.shape)

print("\n=== KOLOM ===")
print(df.columns.tolist())

print("\n=== 5 BARIS PERTAMA ===")
print(df.head())

print("\n=== TIPE DATA ===")
print(df.dtypes)

print("\n=== DATA KOSONG ===")
print(df.isnull().sum())

print("\n=== DUPLIKAT ===")
print(df.duplicated().sum())

print("\n=== STATISTIK ===")
print(df.describe())