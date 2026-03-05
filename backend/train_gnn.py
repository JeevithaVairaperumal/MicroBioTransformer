"""
MicroBioTransform GNN - Step 3: Training
Run AFTER build_graph.py
Output: model/gnn_model.pt
"""

import torch
import torch.nn as nn
import numpy as np
import pandas as pd
import json
import os
from pathlib import Path
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from model_gnn import get_model

PROCESSED = Path("processed")
MODEL_DIR = Path("model")
MODEL_DIR.mkdir(exist_ok=True)

print("="*60)
print("MicroBioTransform GNN — Training")
print("="*60)

# ── Load graph ─────────────────────────────────────────────────
print("\n[1/6] Loading graph...")
data = torch.load(PROCESSED/"graph_data.pt", weights_only=False)
print(f"  Graph loaded.")
for nt in data.node_types:
    print(f"  {nt}: {data[nt].x.shape}")

# ── Load index maps ────────────────────────────────────────────
with open(PROCESSED/"index_maps.json") as f:
    maps = json.load(f)

drug2idx = maps["drug2idx"]
bac2idx  = maps["bac2idx"]
enz2idx  = maps["enz2idx"]

# ── Load interactions (training samples) ──────────────────────
print("\n[2/6] Preparing training samples...")
interactions = pd.read_csv(PROCESSED/"interactions.csv")
RISK_MAP = {"High": 2, "Medium": 1, "Low": 0}

samples = []
for _, row in interactions.iterrows():
    d = str(row["drug"]).lower().strip()
    b = str(row["bacteria"]).strip()
    e = str(row["enzyme"]).strip()
    r = row["risk"]
    if d in drug2idx and b in bac2idx and e in enz2idx:
        samples.append({
            "drug_idx": drug2idx[d],
            "bac_idx":  bac2idx[b],
            "enz_idx":  enz2idx[e],
            "label":    RISK_MAP.get(r, 1),
        })

print(f"  Valid samples: {len(samples)}")
labels = [s["label"] for s in samples]
counts = {0: labels.count(0), 1: labels.count(1), 2: labels.count(2)}
print(f"  Label distribution: Low={counts[0]}, Medium={counts[1]}, High={counts[2]}")

# ── Dataset ────────────────────────────────────────────────────
class InteractionDataset(Dataset):
    def __init__(self, samples):
        self.samples = samples
    def __len__(self):
        return len(self.samples)
    def __getitem__(self, idx):
        s = self.samples[idx]
        return (
            torch.tensor(s["drug_idx"], dtype=torch.long),
            torch.tensor(s["bac_idx"],  dtype=torch.long),
            torch.tensor(s["enz_idx"],  dtype=torch.long),
            torch.tensor(s["label"],    dtype=torch.long),
        )

# Train/val/test split
train_s, test_s  = train_test_split(samples, test_size=0.2, random_state=42,
                                     stratify=[s["label"] for s in samples])
train_s, val_s   = train_test_split(train_s, test_size=0.1, random_state=42,
                                     stratify=[s["label"] for s in train_s])

train_ds = InteractionDataset(train_s)
val_ds   = InteractionDataset(val_s)
test_ds  = InteractionDataset(test_s)

train_dl = DataLoader(train_ds, batch_size=512, shuffle=True)
val_dl   = DataLoader(val_ds,   batch_size=512, shuffle=False)
test_dl  = DataLoader(test_ds,  batch_size=512, shuffle=False)

print(f"  Train: {len(train_ds)}, Val: {len(val_ds)}, Test: {len(test_ds)}")

# ── Class weights (handle imbalance) ──────────────────────────
total = len(samples)
weights = torch.tensor([
    total / (3 * counts[0] + 1e-6),
    total / (3 * counts[1] + 1e-6),
    total / (3 * counts[2] + 1e-6),
], dtype=torch.float)
weights = weights / weights.sum()
print(f"  Class weights: {weights.tolist()}")

# ── Model setup ────────────────────────────────────────────────
print("\n[3/6] Setting up model...")
device = torch.device("cpu")

model = get_model(hidden_dim=128, num_classes=3, dropout=0.3).to(device)

# Move graph data to device
x_dict = {k: data[k].x.to(device) for k in data.node_types}
edge_index_dict = {}
for et in data.edge_types:
    if hasattr(data[et], 'edge_index'):
        edge_index_dict[et] = data[et].edge_index.to(device)

total_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
print(f"  Model parameters: {total_params:,}")

optimizer  = torch.optim.Adam(model.parameters(), lr=0.001, weight_decay=1e-4)
scheduler  = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, patience=5, factor=0.5)
loss_fn    = nn.CrossEntropyLoss(weight=weights.to(device))

# ── Training loop ──────────────────────────────────────────────
print("\n[4/6] Training...")
EPOCHS     = 50
best_val   = 0.0
best_epoch = 0
history    = []

for epoch in range(1, EPOCHS + 1):
    # ── Train ──
    model.train()
    train_loss, train_correct, train_total = 0.0, 0, 0
    for drug_idx, bac_idx, enz_idx, labels_batch in train_dl:
        drug_idx    = drug_idx.to(device)
        bac_idx     = bac_idx.to(device)
        enz_idx     = enz_idx.to(device)
        labels_batch = labels_batch.to(device)

        optimizer.zero_grad()
        logits = model(x_dict, edge_index_dict, drug_idx, bac_idx, enz_idx)
        loss   = loss_fn(logits, labels_batch)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()

        train_loss    += loss.item() * len(labels_batch)
        preds          = logits.argmax(dim=-1)
        train_correct += (preds == labels_batch).sum().item()
        train_total   += len(labels_batch)

    train_loss /= train_total
    train_acc   = train_correct / train_total

    # ── Validate ──
    model.eval()
    val_correct, val_total = 0, 0
    with torch.no_grad():
        for drug_idx, bac_idx, enz_idx, labels_batch in val_dl:
            drug_idx     = drug_idx.to(device)
            bac_idx      = bac_idx.to(device)
            enz_idx      = enz_idx.to(device)
            labels_batch = labels_batch.to(device)
            logits = model(x_dict, edge_index_dict, drug_idx, bac_idx, enz_idx)
            preds  = logits.argmax(dim=-1)
            val_correct += (preds == labels_batch).sum().item()
            val_total   += len(labels_batch)

    val_acc = val_correct / val_total
    scheduler.step(1 - val_acc)

    history.append({"epoch": epoch, "train_loss": train_loss, "train_acc": train_acc, "val_acc": val_acc})

    if val_acc > best_val:
        best_val   = val_acc
        best_epoch = epoch
        torch.save({
            "model_state": model.state_dict(),
            "epoch":       epoch,
            "val_acc":     val_acc,
            "hidden_dim":  128,
        }, MODEL_DIR/"gnn_model.pt")

    if epoch % 5 == 0 or epoch == 1:
        print(f"  Epoch {epoch:3d} | Loss: {train_loss:.4f} | Train: {train_acc:.4f} | Val: {val_acc:.4f} {'★ best' if epoch==best_epoch else ''}")

print(f"\n  Best val accuracy: {best_val:.4f} at epoch {best_epoch}")

# ── Test evaluation ────────────────────────────────────────────
print("\n[5/6] Test evaluation...")

checkpoint = torch.load(MODEL_DIR/"gnn_model.pt", weights_only=False)
model.load_state_dict(checkpoint["model_state"])
model.eval()

all_preds, all_labels = [], []
with torch.no_grad():
    for drug_idx, bac_idx, enz_idx, labels_batch in test_dl:
        drug_idx     = drug_idx.to(device)
        bac_idx      = bac_idx.to(device)
        enz_idx      = enz_idx.to(device)
        labels_batch = labels_batch.to(device)
        logits = model(x_dict, edge_index_dict, drug_idx, bac_idx, enz_idx)
        preds  = logits.argmax(dim=-1)
        all_preds.extend(preds.cpu().tolist())
        all_labels.extend(labels_batch.cpu().tolist())

test_acc = accuracy_score(all_labels, all_preds)
print(f"\n  Test Accuracy: {test_acc:.4f} ({round(test_acc*100,2)}%)")
print("\n  Classification Report:")
print(classification_report(all_labels, all_preds, target_names=["Low","Medium","High"]))

# ── Save final metadata ────────────────────────────────────────
print("\n[6/6] Saving metadata...")
metadata = {
    "test_accuracy":    round(test_acc, 4),
    "best_val_accuracy": round(best_val, 4),
    "best_epoch":       best_epoch,
    "total_samples":    len(samples),
    "hidden_dim":       128,
    "epochs_trained":   EPOCHS,
    "label_map":        {"Low": 0, "Medium": 1, "High": 2},
    "risk_map":         {0: "Low", 1: "Medium", 2: "High"},
    "node_counts": {
        "drugs":     len(drug2idx),
        "bacteria":  len(bac2idx),
        "enzymes":   len(enz2idx),
    }
}
import json
with open(MODEL_DIR/"gnn_metadata.json","w") as f:
    json.dump(metadata, f, indent=2)

print(f"  Metadata saved to model/gnn_metadata.json")
print(f"\n  Model saved to model/gnn_model.pt")
print(f"\nNext step: python main.py (or uvicorn main:app --reload)")