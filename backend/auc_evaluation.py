"""
MicroBioTransform GNN - AUC Evaluation
Run AFTER training: python evaluate_auc.py
"""

import torch
import numpy as np
import pandas as pd
import json
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    roc_auc_score, roc_curve,
    classification_report, confusion_matrix,
    accuracy_score
)
import matplotlib
matplotlib.use("Agg")  # no display needed
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from model_gnn import get_model

PROCESSED = Path("processed")
MODEL_DIR  = Path("model")

print("="*60)
print("MicroBioTransform GNN — AUC Evaluation")
print("="*60)

# ── Load ──────────────────────────────────────────────────────
print("\n[1/4] Loading model and graph...")
data = torch.load(PROCESSED/"graph_data.pt", weights_only=False)

with open(PROCESSED/"index_maps.json") as f:
    maps = json.load(f)
drug2idx = maps["drug2idx"]
bac2idx  = maps["bac2idx"]
enz2idx  = maps["enz2idx"]

model = get_model(hidden_dim=128, num_classes=3, dropout=0.3)
ckpt  = torch.load(MODEL_DIR/"gnn_model.pt", weights_only=False)
model.load_state_dict(ckpt["model_state"])
model.eval()

x_dict = {k: data[k].x for k in data.node_types}
eid    = {}
for et in data.edge_types:
    if hasattr(data[et], "edge_index"):
        eid[et] = data[et].edge_index
if ('drug','interacts','bacteria') in eid:
    eid[('bacteria','rev_interacts','drug')] = eid[('drug','interacts','bacteria')].flip(0)
if ('drug','impacts','bacteria') in eid:
    eid[('bacteria','rev_impacts','drug')] = eid[('drug','impacts','bacteria')].flip(0)

# ── Prepare test set ──────────────────────────────────────────
print("[2/4] Preparing test set...")
RISK_MAP = {"High":2,"Medium":1,"Low":0}
interactions = pd.read_csv(PROCESSED/"interactions.csv")

samples = []
for _, row in interactions.iterrows():
    d = str(row["drug"]).lower().strip()
    b = str(row["bacteria"]).strip()
    e = str(row["enzyme"]).strip()
    if d in drug2idx and b in bac2idx and e in enz2idx:
        samples.append({
            "drug_idx": drug2idx[d],
            "bac_idx":  bac2idx[b],
            "enz_idx":  enz2idx[e],
            "label":    RISK_MAP.get(row["risk"], 1),
        })

labels_all = [s["label"] for s in samples]
_, test_s = train_test_split(samples, test_size=0.2, random_state=42,
                              stratify=labels_all)
print(f"  Test samples: {len(test_s)}")

# ── Get predictions ───────────────────────────────────────────
print("[3/4] Running inference...")
BATCH = 512
all_probs, all_preds, all_labels = [], [], []

with torch.no_grad():
    for i in range(0, len(test_s), BATCH):
        batch = test_s[i:i+BATCH]
        d_idx = torch.tensor([s["drug_idx"] for s in batch], dtype=torch.long)
        b_idx = torch.tensor([s["bac_idx"]  for s in batch], dtype=torch.long)
        e_idx = torch.tensor([s["enz_idx"]  for s in batch], dtype=torch.long)
        labs  = [s["label"] for s in batch]

        logits = model(x_dict, eid, d_idx, b_idx, e_idx)
        probs  = torch.softmax(logits, dim=-1).numpy()
        preds  = np.argmax(probs, axis=1)

        all_probs.append(probs)
        all_preds.extend(preds.tolist())
        all_labels.extend(labs)

all_probs  = np.vstack(all_probs)  # [N, 3]
all_labels = np.array(all_labels)
all_preds  = np.array(all_preds)

# ── Compute AUC ───────────────────────────────────────────────
print("\n[4/4] Computing metrics...")

CLASS_NAMES = ["Low", "Medium", "High"]

# One-vs-Rest AUC for each class
auc_per_class = {}
for i, cls in enumerate(CLASS_NAMES):
    binary_labels = (all_labels == i).astype(int)
    if binary_labels.sum() > 0:
        auc = roc_auc_score(binary_labels, all_probs[:, i])
        auc_per_class[cls] = round(auc, 4)

# Macro AUC (one-vs-rest)
try:
    macro_auc = roc_auc_score(all_labels, all_probs, multi_class="ovr", average="macro")
    weighted_auc = roc_auc_score(all_labels, all_probs, multi_class="ovr", average="weighted")
except Exception as e:
    macro_auc = weighted_auc = 0.0
    print(f"  AUC error: {e}")

acc = accuracy_score(all_labels, all_preds)

print("\n" + "="*60)
print("RESULTS")
print("="*60)
print(f"\n  Accuracy        : {acc:.4f} ({round(acc*100,2)}%)")
print(f"  Macro AUC       : {macro_auc:.4f}")
print(f"  Weighted AUC    : {weighted_auc:.4f}")
print(f"\n  Per-class AUC (One-vs-Rest):")
for cls, auc in auc_per_class.items():
    bar = "█" * int(auc * 30)
    print(f"    {cls:<8} : {auc:.4f}  {bar}")

print(f"\n  Classification Report:")
print(classification_report(all_labels, all_preds, target_names=CLASS_NAMES))

print(f"  Confusion Matrix:")
cm = confusion_matrix(all_labels, all_preds)
header = f"{'':>10}" + "".join(f"{c:>10}" for c in CLASS_NAMES)
print(f"  {header}")
for i, row_vals in enumerate(cm):
    print(f"  {CLASS_NAMES[i]:>10}" + "".join(f"{v:>10}" for v in row_vals))

# ── Plot ROC curves ───────────────────────────────────────────
COLORS = {"Low":"#2ed573","Medium":"#ffa502","High":"#ff4757"}

fig, axes = plt.subplots(1, 2, figsize=(14, 6))
fig.patch.set_facecolor("#111827")

# Left — ROC curves per class
ax = axes[0]
ax.set_facecolor("#1a2235")
ax.set_title("ROC Curves (One-vs-Rest)", color="white", fontsize=13, pad=12)

for i, cls in enumerate(CLASS_NAMES):
    binary = (all_labels == i).astype(int)
    if binary.sum() > 0:
        fpr, tpr, _ = roc_curve(binary, all_probs[:, i])
        auc = auc_per_class.get(cls, 0)
        ax.plot(fpr, tpr, color=COLORS[cls], linewidth=2.5, label=f"{cls} (AUC={auc:.3f})")

ax.plot([0,1],[0,1],"--",color="#4a5568",linewidth=1.5,label="Random (AUC=0.500)")
ax.set_xlabel("False Positive Rate", color="#94a3b8")
ax.set_ylabel("True Positive Rate", color="#94a3b8")
ax.tick_params(colors="#94a3b8")
for spine in ax.spines.values(): spine.set_color("#1e2d45")
ax.set_xlim([0,1]); ax.set_ylim([0,1.02])
legend = ax.legend(facecolor="#111827", labelcolor="white", edgecolor="#1e2d45", fontsize=10)
ax.text(0.55, 0.15, f"Macro AUC = {macro_auc:.4f}", color="white",
        fontsize=12, fontweight="bold",
        bbox=dict(boxstyle="round,pad=0.4", facecolor="#0a0e1a", edgecolor="#00d4aa"))

# Right — Confusion matrix heatmap
ax2 = axes[1]
ax2.set_facecolor("#1a2235")
ax2.set_title("Confusion Matrix", color="white", fontsize=13, pad=12)

cm_norm = cm.astype(float) / cm.sum(axis=1, keepdims=True)
im = ax2.imshow(cm_norm, cmap="YlOrRd", aspect="auto", vmin=0, vmax=1)

ax2.set_xticks(range(3)); ax2.set_yticks(range(3))
ax2.set_xticklabels(CLASS_NAMES, color="white")
ax2.set_yticklabels(CLASS_NAMES, color="white")
ax2.set_xlabel("Predicted", color="#94a3b8")
ax2.set_ylabel("Actual", color="#94a3b8")
ax2.tick_params(colors="#94a3b8")
for spine in ax2.spines.values(): spine.set_color("#1e2d45")

for i in range(3):
    for j in range(3):
        ax2.text(j, i, f"{cm[i,j]}\n({cm_norm[i,j]:.2f})",
                 ha="center", va="center",
                 color="white" if cm_norm[i,j] < 0.6 else "black",
                 fontsize=10, fontweight="bold")

plt.colorbar(im, ax=ax2).ax.yaxis.set_tick_params(color="white")

plt.tight_layout(pad=2)
out_path = MODEL_DIR / "auc_evaluation.png"
plt.savefig(out_path, dpi=150, bbox_inches="tight", facecolor="#111827")
print(f"\n  Plot saved → {out_path}")

# ── Save to JSON ──────────────────────────────────────────────
results = {
    "accuracy":      round(acc, 4),
    "macro_auc":     round(macro_auc, 4),
    "weighted_auc":  round(weighted_auc, 4),
    "auc_per_class": auc_per_class,
    "test_samples":  len(test_s),
}
with open(MODEL_DIR/"auc_results.json","w") as f:
    json.dump(results, f, indent=2)
print(f"  Results saved → model/auc_results.json")
print("\nDone!")