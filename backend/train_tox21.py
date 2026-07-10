"""
Train Tox21 toxicity models — run once before starting the server
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score
import pickle
import os

print("Loading Tox21 data...")
df = pd.read_csv("processed/tox21.csv")
print(f"Compounds: {len(df)}, Columns: {df.columns.tolist()}")

try:
    from rdkit import Chem
    from rdkit.Chem import AllChem
except ImportError:
    print("Install rdkit first: pip install rdkit")
    exit()

def smiles_to_fp(smiles, radius=2, nbits=2048):
    try:
        mol = Chem.MolFromSmiles(str(smiles))
        if mol is None: return np.zeros(nbits)
        fp = AllChem.GetMorganFingerprintAsBitVect(mol, radius, nBits=nbits)
        return np.array(fp)
    except:
        return np.zeros(nbits)

print("Generating fingerprints...")
fps = np.array([smiles_to_fp(s) for s in df["smiles"]])
print(f"Shape: {fps.shape}")

ENDPOINTS = [
    "NR-AR","NR-AR-LBD","NR-AhR","NR-Aromatase",
    "NR-ER","NR-ER-LBD","NR-PPAR-gamma",
    "SR-ARE","SR-ATAD5","SR-HSE","SR-MMP","SR-p53"
]

models = {}
print("\nTraining...")
for ep in ENDPOINTS:
    if ep not in df.columns: continue
    labels = df[ep]
    valid  = labels.notna()
    X, y   = fps[valid], labels[valid].astype(int)
    if len(y.unique()) < 2: continue
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    clf = RandomForestClassifier(n_estimators=100, class_weight="balanced", random_state=42, n_jobs=-1)
    clf.fit(X_tr, y_tr)
    auc = roc_auc_score(y_te, clf.predict_proba(X_te)[:,1])
    print(f"  {ep}: AUC = {auc:.3f}")
    models[ep] = clf

os.makedirs("model", exist_ok=True)
with open("model/tox21_models.pkl","wb") as f:
    pickle.dump({"models": models, "endpoints": ENDPOINTS}, f)

print(f"\nDone. Saved {len(models)} models.")