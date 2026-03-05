"""
MicroBioTransform GNN - Step 1: Preprocess All Datasets
Run this FIRST before build_graph.py
Output: processed/ folder with clean CSV files ready for graph building
"""

import pandas as pd
import numpy as np
import os
from pathlib import Path

BASE = Path("../datasets")
OUT  = Path("processed")
OUT.mkdir(exist_ok=True)

print("="*60)
print("MicroBioTransform GNN — Dataset Preprocessing")
print("="*60)

# ═══════════════════════════════════════════════════════════════
# 1. GUTMGENE
# ═══════════════════════════════════════════════════════════════
print("\n[1/6] Processing gutMGene...")

df_gut = pd.read_csv(BASE/"gutmgene/data.csv", encoding="latin-1")
df_gut.columns = [c.replace('\ufeff','').strip() for c in df_gut.columns]
bac_col = [c for c in df_gut.columns if 'bacteria' in c.lower()][0]
df_gut = df_gut.rename(columns={bac_col: 'bacteria'})
df_gut = df_gut.dropna(subset=["bacteria","enzyme name","substance"])
df_gut["bacteria"] = df_gut["bacteria"].astype(str).str.strip()
df_gut["enzyme"]   = df_gut["enzyme name"].astype(str).str.strip()
df_gut["drug"]     = df_gut["substance"].astype(str).str.strip().str.lower()
mech_col = [c for c in df_gut.columns if 'mechanism' in c.lower()][0]
df_gut["mechanism"] = df_gut[mech_col].astype(str).str.strip().str.lower()

def classify_risk(m):
    if any(w in m for w in ["toxic","carcinogen","activation","increased","adverse","side effect","teratogen"]):
        return "High"
    elif any(w in m for w in ["metabolism","modification","conversion","biotransform","substrate","induced","involved"]):
        return "Medium"
    else:
        return "Low"

df_gut["risk"] = df_gut["mechanism"].apply(classify_risk)
interactions = df_gut[["bacteria","enzyme","drug","risk","mechanism"]].drop_duplicates()
interactions.to_csv(OUT/"interactions.csv", index=False)
print(f"  Interactions: {len(interactions)}, Risk: {interactions['risk'].value_counts().to_dict()}")

for fname, label in [
    ("Gut Microbe-Microbial metabolite.csv", "microbe_metabolite"),
    ("Gut Microbe-Host Gene.csv", "microbe_gene"),
    ("Microbial metabolite-Host Gene.csv", "metabolite_gene"),
]:
    try:
        df = pd.read_csv(BASE/f"gutmgene/{fname}", encoding="latin-1")
        df.columns = [c.strip() for c in df.columns]
        df.to_csv(OUT/f"{label}.csv", index=False)
        print(f"  {label}: {len(df)} rows, cols: {list(df.columns[:4])}")
    except Exception as e:
        print(f"  {label}: skipped — {e}")

# ═══════════════════════════════════════════════════════════════
# 2. DRUGMAP
# ═══════════════════════════════════════════════════════════════
print("\n[2/6] Processing DrugMap...")

drugmap_files = {
    "1.General Information of Drug.tsv": "drug_info",
    "8.General Information of Drug Metabolism Enzyme (DME).tsv": "drug_metabolism_enzymes",
    "5.General Information of Drug Therapeutic Target (DTT).tsv": "drug_targets",
    "2.General Information of Drug Combination.tsv": "drug_combinations",
    "7.General Information of Drug Off-Target (DOT).tsv": "drug_offtargets",
}

for fname, label in drugmap_files.items():
    try:
        df = pd.read_csv(BASE/f"drugmap/{fname}", sep="\t", encoding="latin-1", low_memory=False)
        df.columns = [c.strip() for c in df.columns]
        df.to_csv(OUT/f"{label}.csv", index=False)
        print(f"  {label}: {len(df)} rows, cols: {list(df.columns[:5])}")
    except Exception as e:
        print(f"  {label}: error — {e}")

# ═══════════════════════════════════════════════════════════════
# 3. MDIPID
# ═══════════════════════════════════════════════════════════════
print("\n[3/6] Processing MDIPID...")

mdipid_files = {
    "1.General Information of Microbiota.csv": "microbiota_info",
    "2.General Information of Drug and Substance.csv": "mdipid_drugs",
    "4.General Information of Microbial Protein.csv": "microbial_proteins",
    "5.Data of Microbiota & their related proteins modulation on drug response (MMDR).csv": "mmdr",
    "6.Data of Drug or other exogenous substances impact on microbiota (DEIM).csv": "deim",
    "7.Data of Microbiota-disease associations (MBDA).csv": "mbda",
    "8.Comprehensive Network Among Microbiota, Drugs, Diseases and Proteins.csv": "network",
}

for fname, label in mdipid_files.items():
    try:
        df = pd.read_csv(BASE/f"mdipid/{fname}", encoding="latin-1", low_memory=False)
        df.columns = [c.strip() for c in df.columns]
        df.to_csv(OUT/f"{label}.csv", index=False)
        print(f"  {label}: {len(df)} rows, cols: {list(df.columns[:5])}")
    except Exception as e:
        print(f"  {label}: error — {e}")

# ═══════════════════════════════════════════════════════════════
# 4. MIMEDB
# ═══════════════════════════════════════════════════════════════
print("\n[4/6] Processing MiMeDB...")

try:
    df_met = pd.read_csv(BASE/"mimedb/mimedb_metabolites_v2.csv", encoding="latin-1", low_memory=False, nrows=50000)
    df_met.columns = [c.strip() for c in df_met.columns]
    df_met.to_csv(OUT/"metabolites.csv", index=False)
    print(f"  Metabolites (50k sample): {len(df_met)} rows, cols: {list(df_met.columns[:6])}")
except Exception as e:
    print(f"  Metabolites: error — {e}")

try:
    df_mic = pd.read_csv(BASE/"mimedb/mimedb_microbes_v2.csv", encoding="latin-1", low_memory=False)
    df_mic.columns = [c.strip() for c in df_mic.columns]
    df_mic.to_csv(OUT/"mimedb_microbes.csv", index=False)
    print(f"  MiMeDB microbes: {len(df_mic)} rows, cols: {list(df_mic.columns[:6])}")
except Exception as e:
    print(f"  MiMeDB microbes: error — {e}")

# ═══════════════════════════════════════════════════════════════
# 5. TOX21
# ═══════════════════════════════════════════════════════════════
print("\n[5/6] Processing Tox21...")

try:
    df_tox = pd.read_csv(BASE/"tox21/tox21.csv", encoding="latin-1")
    df_tox.columns = [c.strip() for c in df_tox.columns]
    df_tox.to_csv(OUT/"tox21.csv", index=False)
    print(f"  Tox21: {len(df_tox)} rows, cols: {list(df_tox.columns)}")
except Exception as e:
    print(f"  Tox21: error — {e}")

# ═══════════════════════════════════════════════════════════════
# 6. RETRORULES
# ═══════════════════════════════════════════════════════════════
print("\n[6/6] Processing RetroRules (sample)...")

try:
    df_rr = pd.read_csv(BASE/"retrorules/retrorules-v3.0-rhea.csv", encoding="latin-1", low_memory=False, nrows=10000)
    df_rr.columns = [c.strip() for c in df_rr.columns]
    df_rr.to_csv(OUT/"retrorules_sample.csv", index=False)
    print(f"  RetroRules: {len(df_rr)} rows, cols: {list(df_rr.columns[:6])}")
except Exception as e:
    print(f"  RetroRules: error — {e}")

# ═══════════════════════════════════════════════════════════════
# SUMMARY
# ═══════════════════════════════════════════════════════════════
print("\n" + "="*60)
print("PREPROCESSING COMPLETE")
print("="*60)
for f in sorted(OUT.glob("*.csv")):
    print(f"  {f.name:<50} {f.stat().st_size/1024:>8.1f} KB")
print("\nNext step: python build_graph.py")