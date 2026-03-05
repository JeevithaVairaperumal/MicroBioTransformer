"""
MicroBioTransform GNN - Step 2: Build Heterogeneous Graph
Run AFTER preprocess_all.py
Output: processed/graph_data.pt (PyTorch Geometric HeteroData object)
"""

import pandas as pd
import numpy as np
import torch
import os
from pathlib import Path
from torch_geometric.data import HeteroData

OUT = Path("processed")

print("="*60)
print("MicroBioTransform GNN — Graph Construction")
print("="*60)

# ═══════════════════════════════════════════════════════════════
# LOAD ALL PROCESSED FILES
# ═══════════════════════════════════════════════════════════════
print("\n[1/7] Loading processed files...")

interactions  = pd.read_csv(OUT/"interactions.csv")
drug_info     = pd.read_csv(OUT/"drug_info.csv", low_memory=False)
tox21         = pd.read_csv(OUT/"tox21.csv")
microbiota    = pd.read_csv(OUT/"microbiota_info.csv")
mmdr          = pd.read_csv(OUT/"mmdr.csv", low_memory=False)
mbda          = pd.read_csv(OUT/"mbda.csv", low_memory=False)
deim          = pd.read_csv(OUT/"deim.csv", low_memory=False)
network       = pd.read_csv(OUT/"network.csv", low_memory=False)
mic_metabolite= pd.read_csv(OUT/"microbe_metabolite.csv")
mimedb_mic    = pd.read_csv(OUT/"mimedb_microbes.csv", low_memory=False)
drug_targets  = pd.read_csv(OUT/"drug_targets.csv", low_memory=False)
drug_dme      = pd.read_csv(OUT/"drug_metabolism_enzymes.csv")

print("  All files loaded.")

# ═══════════════════════════════════════════════════════════════
# 2. BUILD NODE INDEX MAPS
# ═══════════════════════════════════════════════════════════════
print("\n[2/7] Building node index maps...")

# Drug nodes — from gutMGene interactions + DrugMap
all_drugs = sorted(set(
    interactions["drug"].str.lower().str.strip().unique().tolist() +
    drug_info["Drug_Name"].str.lower().str.strip().dropna().unique().tolist()
))
drug2idx = {d: i for i, d in enumerate(all_drugs)}

# Bacteria nodes — from gutMGene + MDIPID + MiMeDB
all_bacteria = sorted(set(
    interactions["bacteria"].str.strip().unique().tolist() +
    microbiota["SpeciesName"].str.strip().dropna().unique().tolist() +
    mimedb_mic["species"].str.strip().dropna().unique().tolist()
))
bac2idx = {b: i for i, b in enumerate(all_bacteria)}

# Enzyme nodes
all_enzymes = sorted(interactions["enzyme"].str.strip().unique().tolist())
enz2idx = {e: i for i, e in enumerate(all_enzymes)}

# Disease nodes — from MBDA
all_diseases = sorted(mbda["Disease_Entry"].str.strip().dropna().unique().tolist())
dis2idx = {d: i for i, d in enumerate(all_diseases)}

# Protein nodes — from MMDR + drug targets
protein_from_mmdr    = mmdr["Related_protein"].str.strip().dropna().unique().tolist()
protein_from_targets = drug_targets["Target_Name"].str.strip().dropna().unique().tolist()
all_proteins = sorted(set(protein_from_mmdr + protein_from_targets))
prot2idx = {p: i for i, p in enumerate(all_proteins)}

print(f"  Drug nodes     : {len(drug2idx)}")
print(f"  Bacteria nodes : {len(bac2idx)}")
print(f"  Enzyme nodes   : {len(enz2idx)}")
print(f"  Disease nodes  : {len(dis2idx)}")
print(f"  Protein nodes  : {len(prot2idx)}")

# ═══════════════════════════════════════════════════════════════
# 3. BUILD NODE FEATURES
# ═══════════════════════════════════════════════════════════════
print("\n[3/7] Building node features...")

# ── Drug features ──────────────────────────────────────────────
# Tox21 features (12 toxicity endpoints)
TOX_COLS = ['NR-AR','NR-AR-LBD','NR-AhR','NR-Aromatase','NR-ER','NR-ER-LBD',
            'NR-PPAR-gamma','SR-ARE','SR-ATAD5','SR-HSE','SR-MMP','SR-p53']

tox21["drug_lower"] = tox21["mol_id"].astype(str).str.lower().str.strip()
tox_feat_dim = len(TOX_COLS)

drug_feat_matrix = np.zeros((len(drug2idx), tox_feat_dim + 1), dtype=np.float32)
# +1 for "is_in_training" flag

for _, row in tox21.iterrows():
    drug_name = str(row.get("mol_id","")).lower().strip()
    if drug_name in drug2idx:
        idx = drug2idx[drug_name]
        for j, col in enumerate(TOX_COLS):
            val = row.get(col, np.nan)
            drug_feat_matrix[idx, j] = 0.0 if pd.isna(val) else float(val)

# Mark drugs in gutMGene training data
for drug in interactions["drug"].unique():
    if drug in drug2idx:
        drug_feat_matrix[drug2idx[drug], -1] = 1.0

print(f"  Drug features shape: {drug_feat_matrix.shape}")

# ── Bacteria features ──────────────────────────────────────────
# Features: is_in_gutmgene, is_in_mdipid, is_in_mimedb, disease_count
bac_feat_matrix = np.zeros((len(bac2idx), 5), dtype=np.float32)

gutmgene_bac = set(interactions["bacteria"].str.strip().unique())
mdipid_bac   = set(microbiota["SpeciesName"].str.strip().dropna().unique())
mimedb_bac   = set(mimedb_mic["species"].str.strip().dropna().unique())

# Disease association counts per bacterium
disease_counts = mbda.groupby("SpeciesName").size().to_dict()

for bac, idx in bac2idx.items():
    bac_feat_matrix[idx, 0] = 1.0 if bac in gutmgene_bac else 0.0
    bac_feat_matrix[idx, 1] = 1.0 if bac in mdipid_bac   else 0.0
    bac_feat_matrix[idx, 2] = 1.0 if bac in mimedb_bac   else 0.0
    bac_feat_matrix[idx, 3] = float(disease_counts.get(bac, 0))
    # MMDR drug modulation count
    mmdr_count = len(mmdr[mmdr["Related_protein"].str.contains(bac[:6], na=False)]) if len(bac) > 5 else 0
    bac_feat_matrix[idx, 4] = float(min(mmdr_count, 100))

# Normalise disease count column
max_dc = bac_feat_matrix[:, 3].max()
if max_dc > 0:
    bac_feat_matrix[:, 3] /= max_dc

print(f"  Bacteria features shape: {bac_feat_matrix.shape}")

# ── Enzyme features ────────────────────────────────────────────
# One-hot by enzyme family
ENZYME_FAMILIES = ["glucuronidase","reductase","glucosidase","hydrolase",
                   "transferase","decarboxylase","phosphorylase","oxidase",
                   "protease","isomerase","lyase","synthase","unknown"]

enz_feat_matrix = np.zeros((len(enz2idx), len(ENZYME_FAMILIES)), dtype=np.float32)

for enz, idx in enz2idx.items():
    enz_lower = enz.lower()
    for j, family in enumerate(ENZYME_FAMILIES):
        if family in enz_lower:
            enz_feat_matrix[idx, j] = 1.0
            break
    else:
        enz_feat_matrix[idx, -1] = 1.0  # unknown

print(f"  Enzyme features shape: {enz_feat_matrix.shape}")

# ── Disease features ────────────────────────────────────────────
dis_feat_matrix = np.ones((len(dis2idx), 1), dtype=np.float32)
print(f"  Disease features shape: {dis_feat_matrix.shape}")

# ── Protein features ────────────────────────────────────────────
prot_feat_matrix = np.ones((len(prot2idx), 1), dtype=np.float32)
print(f"  Protein features shape: {prot_feat_matrix.shape}")

# ═══════════════════════════════════════════════════════════════
# 4. BUILD EDGES
# ═══════════════════════════════════════════════════════════════
print("\n[4/7] Building edges...")

# ── Edge 1: Drug → Bacteria (gutMGene interactions) ────────────
RISK_MAP = {"High": 2, "Medium": 1, "Low": 0}

drug_bac_src, drug_bac_dst, drug_bac_labels = [], [], []
for _, row in interactions.iterrows():
    d = str(row["drug"]).lower().strip()
    b = str(row["bacteria"]).strip()
    r = row["risk"]
    if d in drug2idx and b in bac2idx:
        drug_bac_src.append(drug2idx[d])
        drug_bac_dst.append(bac2idx[b])
        drug_bac_labels.append(RISK_MAP.get(r, 1))

print(f"  Drug→Bacteria edges: {len(drug_bac_src)}")

# ── Edge 2: Bacteria → Disease (MBDA) ──────────────────────────
bac_dis_src, bac_dis_dst = [], []
for _, row in mbda.iterrows():
    b = str(row.get("SpeciesName","")).strip()
    d = str(row.get("Disease_Entry","")).strip()
    if b in bac2idx and d in dis2idx:
        bac_dis_src.append(bac2idx[b])
        bac_dis_dst.append(dis2idx[d])

print(f"  Bacteria→Disease edges: {len(bac_dis_src)}")

# ── Edge 3: Drug → Protein (DrugMap targets) ───────────────────
drug_prot_src, drug_prot_dst = [], []
drug_id_to_name = dict(zip(
    drug_info["DrugID"].astype(str),
    drug_info["Drug_Name"].str.lower().str.strip()
))
target_name_col = "Target_Name"
drug_id_col_in_targets = next((c for c in drug_targets.columns if 'drug' in c.lower() and 'id' in c.lower()), None)

if drug_id_col_in_targets:
    for _, row in drug_targets.iterrows():
        drug_id = str(row.get(drug_id_col_in_targets, ""))
        drug_name = drug_id_to_name.get(drug_id, "").lower().strip()
        prot_name = str(row.get(target_name_col, "")).strip()
        if drug_name in drug2idx and prot_name in prot2idx:
            drug_prot_src.append(drug2idx[drug_name])
            drug_prot_dst.append(prot2idx[prot_name])

print(f"  Drug→Protein edges: {len(drug_prot_src)}")

# ── Edge 4: Bacteria → Protein (MMDR microbial proteins) ───────
bac_prot_src, bac_prot_dst = [], []
mic_id_to_species = {}
mic_col = [c for c in microbiota.columns if 'id' in c.lower() and 'mic' in c.lower()]
if mic_col:
    mic_id_to_species = dict(zip(
        microbiota[mic_col[0]].astype(str).str.strip(),
        microbiota["SpeciesName"].str.strip()
    ))

mic_id_col_mmdr = next((c for c in mmdr.columns if 'mic' in c.lower() and 'id' in c.lower()), None)
if mic_id_col_mmdr:
    for _, row in mmdr.iterrows():
        mic_id = str(row.get(mic_id_col_mmdr, "")).strip()
        species = mic_id_to_species.get(mic_id, "")
        prot    = str(row.get("Related_protein", "")).strip()
        if species in bac2idx and prot in prot2idx:
            bac_prot_src.append(bac2idx[species])
            bac_prot_dst.append(prot2idx[prot])

print(f"  Bacteria→Protein edges: {len(bac_prot_src)}")

# ── Edge 5: Drug → Bacteria reverse (DEIM) ─────────────────────
drug_bac2_src, drug_bac2_dst = [], []
for _, row in deim.iterrows():
    drug_name = str(row.get("Drug_Name","")).lower().strip()
    species   = str(row.get("SpeciesName","")).strip()
    if drug_name in drug2idx and species in bac2idx:
        drug_bac2_src.append(drug2idx[drug_name])
        drug_bac2_dst.append(bac2idx[species])

print(f"  Drug→Bacteria (DEIM) edges: {len(drug_bac2_src)}")

# ═══════════════════════════════════════════════════════════════
# 5. ASSEMBLE HETERODATA GRAPH
# ═══════════════════════════════════════════════════════════════
print("\n[5/7] Assembling HeteroData graph...")

data = HeteroData()

# Node features
data["drug"].x      = torch.tensor(drug_feat_matrix, dtype=torch.float)
data["bacteria"].x  = torch.tensor(bac_feat_matrix,  dtype=torch.float)
data["enzyme"].x    = torch.tensor(enz_feat_matrix,  dtype=torch.float)
data["disease"].x   = torch.tensor(dis_feat_matrix,  dtype=torch.float)
data["protein"].x   = torch.tensor(prot_feat_matrix, dtype=torch.float)

# Edges
def make_edge(src_list, dst_list):
    if len(src_list) == 0:
        return torch.zeros((2, 0), dtype=torch.long)
    return torch.tensor([src_list, dst_list], dtype=torch.long)

# Main prediction edges (with labels)
if drug_bac_src:
    data["drug","interacts","bacteria"].edge_index = make_edge(drug_bac_src, drug_bac_dst)
    data["drug","interacts","bacteria"].edge_label = torch.tensor(drug_bac_labels, dtype=torch.long)

# Context edges
if bac_dis_src:
    data["bacteria","associated_with","disease"].edge_index = make_edge(bac_dis_src, bac_dis_dst)
if drug_prot_src:
    data["drug","targets","protein"].edge_index = make_edge(drug_prot_src, drug_prot_dst)
if bac_prot_src:
    data["bacteria","expresses","protein"].edge_index = make_edge(bac_prot_src, bac_prot_dst)
if drug_bac2_src:
    data["drug","impacts","bacteria"].edge_index = make_edge(drug_bac2_src, drug_bac2_dst)

# ═══════════════════════════════════════════════════════════════
# 6. SAVE GRAPH + MAPPINGS
# ═══════════════════════════════════════════════════════════════
print("\n[6/7] Saving graph and mappings...")

torch.save(data, OUT/"graph_data.pt")
print(f"  Graph saved to processed/graph_data.pt")

# Save index maps as JSON for use during inference
import json
maps = {
    "drug2idx": drug2idx,
    "bac2idx":  bac2idx,
    "enz2idx":  enz2idx,
    "dis2idx":  dis2idx,
    "prot2idx": prot2idx,
    "idx2drug": {v:k for k,v in drug2idx.items()},
    "idx2bac":  {v:k for k,v in bac2idx.items()},
    "idx2enz":  {v:k for k,v in enz2idx.items()},
}
with open(OUT/"index_maps.json","w") as f:
    json.dump(maps, f)
print(f"  Index maps saved to processed/index_maps.json")

# Save bacteria and enzyme lists for frontend dropdowns
with open(OUT/"options.json","w") as f:
    json.dump({
        "bacteria": sorted(list(gutmgene_bac)),
        "enzymes":  all_enzymes,
        "drugs":    sorted(interactions["drug"].unique().tolist()),
    }, f)
print(f"  Options saved to processed/options.json")

# ═══════════════════════════════════════════════════════════════
# 7. PRINT GRAPH SUMMARY
# ═══════════════════════════════════════════════════════════════
print("\n[7/7] Graph Summary:")
print("="*60)
print(f"  Node types:")
for node_type in data.node_types:
    print(f"    {node_type:<20} {data[node_type].x.shape}")
print(f"\n  Edge types:")
for edge_type in data.edge_types:
    ei = data[edge_type].edge_index
    print(f"    {str(edge_type):<50} {ei.shape[1]} edges")
print("\nNext step: python train_gnn.py")