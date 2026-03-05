# """
# MicroBioTransform - Model Training Script
# Trains a Random Forest classifier on gutMGene data
# Run this ONCE to generate model/model.pkl
# """

# import pandas as pd
# import numpy as np
# import pickle
# import os
# from sklearn.model_selection import train_test_split
# from sklearn.preprocessing import LabelEncoder
# from sklearn.ensemble import RandomForestClassifier
# from sklearn.metrics import classification_report, accuracy_score

# # ── Paths ────────────────────────────────────────────────────────────────────
# DATA_PATH = "../datasets/gutmgene/Gut Microbe-Microbial metabolite.csv"
# MODEL_DIR = "model"
# MODEL_PATH = "model/model.pkl"

# os.makedirs(MODEL_DIR, exist_ok=True)

# # ── Load Data ────────────────────────────────────────────────────────────────
# print("Loading dataset...")

# # Try gutMGene file first, fallback to old data.csv
# try:
#     df = pd.read_csv(DATA_PATH)
#     print(f"Loaded gutMGene data: {df.shape}")
#     print("Columns:", list(df.columns))
# except:
#     print("gutMGene file not found, trying old data.csv...")
#     df = pd.read_csv("../datasets/gutmgene/data.csv")
#     print(f"Loaded old data: {df.shape}")

# print(df.head(2))
# print("\nColumns:", list(df.columns))

# # ── Flexible Column Mapping ───────────────────────────────────────────────────
# # Map whatever columns exist to standard names
# col_map = {}
# for col in df.columns:
#     cl = col.lower().strip()
#     if 'bacteria' in cl or 'microbe' in cl or 'microorganism' in cl:
#         col_map['bacteria'] = col
#     elif 'enzyme' in cl and 'id' not in cl:
#         col_map['enzyme'] = col
#     elif 'substance' in cl or 'drug' in cl or 'compound' in cl or 'metabolite' in cl:
#         col_map['substance'] = col
#     elif 'mechanism' in cl or 'effect' in cl or 'impact' in cl:
#         col_map['mechanism'] = col

# print("\nDetected column mapping:", col_map)

# # Rename to standard
# rename = {}
# for std, orig in col_map.items():
#     rename[orig] = std
# df = df.rename(columns=rename)

# # Ensure required columns exist
# required = ['bacteria', 'substance']
# for r in required:
#     if r not in df.columns:
#         print(f"WARNING: '{r}' column not found. Using first available columns.")
#         df['bacteria'] = df.iloc[:, 0]
#         df['substance'] = df.iloc[:, 1]
#         break

# if 'enzyme' not in df.columns:
#     df['enzyme'] = 'Unknown'
# if 'mechanism' not in df.columns:
#     df['mechanism'] = 'metabolism'

# # ── Clean Data ───────────────────────────────────────────────────────────────
# df = df.dropna(subset=['bacteria', 'substance'])
# df['bacteria'] = df['bacteria'].astype(str).str.strip()
# df['enzyme'] = df['enzyme'].astype(str).str.strip()
# df['substance'] = df['substance'].astype(str).str.strip().str.lower()
# df['mechanism'] = df['mechanism'].astype(str).str.strip().str.lower()

# print(f"\nAfter cleaning: {df.shape}")

# # ── Risk Label Creation ──────────────────────────────────────────────────────
# def classify_risk(mechanism):
#     m = str(mechanism).lower()
#     if any(w in m for w in ['toxic', 'carcinogen', 'activation', 'increased', 'harmful', 'adverse', 'side effect', 'teratogen']):
#         return 'High'
#     elif any(w in m for w in ['metabolism', 'modification', 'conversion', 'biotransform', 'substrate', 'induced']):
#         return 'Medium'
#     elif any(w in m for w in ['detox', 'inactivat', 'decreased', 'no impact', 'beneficial', 'reduce']):
#         return 'Low'
#     else:
#         return 'Medium'

# df['risk_level'] = df['mechanism'].apply(classify_risk)
# print("\nRisk distribution:")
# print(df['risk_level'].value_counts())

# # ── Features ─────────────────────────────────────────────────────────────────
# features = ['bacteria', 'enzyme', 'substance']
# X = df[features].copy()
# y = df['risk_level']

# # ── Encode ───────────────────────────────────────────────────────────────────
# encoders = {}
# for col in features:
#     le = LabelEncoder()
#     X[col] = le.fit_transform(X[col].astype(str))
#     encoders[col] = le

# target_encoder = LabelEncoder()
# y_encoded = target_encoder.fit_transform(y)

# print(f"\nFeatures shape: {X.shape}")
# print(f"Classes: {target_encoder.classes_}")

# # ── Train ─────────────────────────────────────────────────────────────────────
# X_train, X_test, y_train, y_test = train_test_split(
#     X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
# )

# print("\nTraining Random Forest...")
# model = RandomForestClassifier(
#     n_estimators=200,
#     max_depth=None,
#     random_state=42,
#     n_jobs=-1
# )
# model.fit(X_train, y_train)

# y_pred = model.predict(X_test)
# acc = accuracy_score(y_test, y_pred)
# print(f"\nModel Accuracy: {acc:.4f}")
# print("\nClassification Report:")
# print(classification_report(y_test, y_pred, target_names=target_encoder.classes_))

# # ── Save substances list for drug name lookup ─────────────────────────────────
# substance_list = sorted(df['substance'].unique().tolist())
# bacteria_list = sorted(df['bacteria'].unique().tolist())
# enzyme_list = sorted(df['enzyme'].unique().tolist())

# # ── Save Model ────────────────────────────────────────────────────────────────
# with open(MODEL_PATH, 'wb') as f:
#     pickle.dump({
#         'model': model,
#         'encoders': encoders,
#         'target_encoder': target_encoder,
#         'substance_list': substance_list,
#         'bacteria_list': bacteria_list,
#         'enzyme_list': enzyme_list,
#         'accuracy': acc
#     }, f)

# print(f"\n✅ Model saved to {MODEL_PATH}")
# print(f"   Substances: {len(substance_list)}")
# print(f"   Bacteria: {len(bacteria_list)}")
# print(f"   Enzymes: {len(enzyme_list)}")






"""
MicroBioTransform - Model Training Script
Run this ONCE before starting the server.
Command: python train_model.py
"""

import pandas as pd
import numpy as np
import pickle
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score

MODEL_DIR = "model"
MODEL_PATH = "model/model.pkl"
os.makedirs(MODEL_DIR, exist_ok=True)

# ── Load Data ─────────────────────────────────────────────────────────────────
print("Loading dataset...")
DATA_PATHS = [
    "../datasets/gutmgene/data.csv",
    "data.csv",
    "../data/data.csv",
]

df = None
for path in DATA_PATHS:
    if os.path.exists(path):
        # df = pd.read_csv(path, encoding='utf-8', errors='replace')
        df = pd.read_csv(path, encoding='latin-1')
        print(f"Loaded: {path} — {df.shape}")
        break

if df is None:
    print("ERROR: data.csv not found. Place it in datasets/gutmgene/data.csv")
    exit(1)

# ── Clean ─────────────────────────────────────────────────────────────────────
df = df.dropna(subset=["bacteria", "enzyme name", "substance",
                        "The mechanism by which microbe affect drug metabolism"])
df["bacteria"]     = df["bacteria"].astype(str).str.strip()
df["enzyme name"]  = df["enzyme name"].astype(str).str.strip()
df["substance"]    = df["substance"].astype(str).str.strip().str.lower()
df["mechanism"]    = df["The mechanism by which microbe affect drug metabolism"].astype(str).str.strip().str.lower()

print(f"After cleaning: {df.shape}")

# ── Risk Labels ───────────────────────────────────────────────────────────────
def classify_risk(mechanism):
    m = str(mechanism).lower()
    if any(w in m for w in ["toxic", "carcinogen", "activation", "increased", "harmful",
                              "adverse", "side effect", "teratogen", "carcinogenic"]):
        return "High"
    elif any(w in m for w in ["metabolism", "modification", "conversion",
                               "biotransform", "substrate", "induced", "involved"]):
        return "Medium"
    elif any(w in m for w in ["detox", "inactivat", "decreased", "no impact",
                               "beneficial", "reduce"]):
        return "Low"
    else:
        return "Medium"

df["risk_level"] = df["mechanism"].apply(classify_risk)
print("\nRisk distribution:")
print(df["risk_level"].value_counts())

# ── Features ──────────────────────────────────────────────────────────────────
features = ["bacteria", "enzyme name", "substance"]
X = df[features].copy()
y = df["risk_level"]

# ── Encode ────────────────────────────────────────────────────────────────────
encoders = {}
for col in features:
    le = LabelEncoder()
    X[col] = le.fit_transform(X[col].astype(str))
    # Store with clean key names
    key = "enzyme" if col == "enzyme name" else col
    encoders[key] = le

target_encoder = LabelEncoder()
y_enc = target_encoder.fit_transform(y)

# ── Train ─────────────────────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y_enc, test_size=0.2, random_state=42, stratify=y_enc
)

print("\nTraining Random Forest (200 trees)...")
model = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)
print(f"\nModel Accuracy: {acc:.4f} ({round(acc*100,2)}%)")
print(classification_report(y_test, y_pred, target_names=target_encoder.classes_))

# ── Save ──────────────────────────────────────────────────────────────────────
bacteria_list  = sorted(df["bacteria"].unique().tolist())
enzyme_list    = sorted(df["enzyme name"].unique().tolist())
substance_list = sorted(df["substance"].unique().tolist())

with open(MODEL_PATH, "wb") as f:
    pickle.dump({
        "model": model,
        "encoders": encoders,
        "target_encoder": target_encoder,
        "bacteria_list": bacteria_list,
        "enzyme_list": enzyme_list,
        "substance_list": substance_list,
        "accuracy": acc,
    }, f)

print(f"\nModel saved to {MODEL_PATH}")
print(f"  Bacteria : {len(bacteria_list)}")
print(f"  Enzymes  : {len(enzyme_list)}")
print(f"  Substances: {len(substance_list)}")
print(f"  Classes  : {list(target_encoder.classes_)}")