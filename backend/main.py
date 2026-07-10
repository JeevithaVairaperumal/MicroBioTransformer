
# """
# MicroBioTransform - FastAPI Backend v3.0
# Exact same logic as old Streamlit app but as REST API
# Input: bacteria (dropdown), enzyme (dropdown), drug name (text)
# """

# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from typing import Optional
# import requests
# import pickle
# import numpy as np
# import pandas as pd
# import os
# import difflib

# app = FastAPI(title="MicroBioTransform API", version="3.0.0")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # ── Load Model ───────────────────────────────────────────────────────────────
# MODEL_PATH = "model/model.pkl"
# model_data = None

# def load_model():
#     global model_data
#     if os.path.exists(MODEL_PATH):
#         with open(MODEL_PATH, 'rb') as f:
#             model_data = pickle.load(f)
#         print(f"Model loaded. Accuracy: {model_data.get('accuracy', 'N/A')}")
#     else:
#         print("Model not found. Run train_model.py first.")

# load_model()

# # ── Pydantic Models ──────────────────────────────────────────────────────────
# class PredictRequest(BaseModel):
#     bacteria: str
#     enzyme: str
#     drug_name: str

# # ── PubChem helpers ──────────────────────────────────────────────────────────
# def get_pubchem_data(drug_name: str) -> dict:
#     try:
#         url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{drug_name}/property/IsomericSMILES,MolecularFormula,MolecularWeight,IUPACName,XLogP/JSON"
#         res = requests.get(url, timeout=10)
#         if res.status_code == 200:
#             props = res.json()["PropertyTable"]["Properties"][0]
#             return {
#                 "cid": props.get("CID"),
#                 "smiles": props.get("IsomericSMILES", ""),
#                 "formula": props.get("MolecularFormula", ""),
#                 "weight": props.get("MolecularWeight", ""),
#                 "iupac": props.get("IUPACName", ""),
#                 "xlogp": props.get("XLogP", ""),
#             }
#     except Exception as e:
#         print(f"PubChem error: {e}")
#     return {}

# def get_pubchem_description(cid) -> str:
#     try:
#         url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/description/JSON"
#         res = requests.get(url, timeout=8)
#         if res.status_code == 200:
#             descs = res.json().get("InformationList", {}).get("Information", [])
#             for d in descs:
#                 if "Description" in d and len(d["Description"]) > 30:
#                     return d["Description"][:400]
#     except:
#         pass
#     return ""

# # ── Fuzzy match substance ────────────────────────────────────────────────────
# def find_substance_match(drug_name: str, substance_list: list):
#     drug_lower = drug_name.lower().strip()
#     if drug_lower in substance_list:
#         return drug_lower, True
#     matches = difflib.get_close_matches(drug_lower, substance_list, n=1, cutoff=0.6)
#     if matches:
#         return matches[0], True
#     for sub in substance_list:
#         if drug_lower in sub or sub in drug_lower:
#             return sub, True
#     return drug_lower, False

# # ── Endpoints ─────────────────────────────────────────────────────────────────
# @app.get("/")
# def root():
#     return {
#         "status": "MicroBioTransform API v3.0 running",
#         "model_loaded": model_data is not None,
#     }

# @app.get("/options")
# def get_options():
#     """Return all dropdown options for frontend"""
#     if not model_data:
#         return {"bacteria": [], "enzymes": [], "substances": []}
#     return {
#         "bacteria": model_data.get("bacteria_list", []),
#         "enzymes": model_data.get("enzyme_list", []),
#         "substances": model_data.get("substance_list", []),
#     }

# @app.post("/predict")
# def predict(req: PredictRequest):
#     if not model_data:
#         raise HTTPException(status_code=503, detail="Model not loaded. Run train_model.py first.")

#     model = model_data["model"]
#     encoders = model_data["encoders"]
#     target_encoder = model_data["target_encoder"]
#     substance_list = model_data.get("substance_list", [])

#     # Match substance
#     matched_substance, substance_found = find_substance_match(req.drug_name, substance_list)

#     # Encode bacteria
#     if req.bacteria in encoders["bacteria"].classes_:
#         b_enc = encoders["bacteria"].transform([req.bacteria])[0]
#     else:
#         raise HTTPException(status_code=400, detail=f"Bacteria '{req.bacteria}' not found in model.")

#     # Encode enzyme
#     if req.enzyme in encoders["enzyme"].classes_:
#         e_enc = encoders["enzyme"].transform([req.enzyme])[0]
#     else:
#         raise HTTPException(status_code=400, detail=f"Enzyme '{req.enzyme}' not found in model.")

#     # Encode substance
#     if matched_substance in encoders["substance"].classes_:
#         s_enc = encoders["substance"].transform([matched_substance])[0]
#     else:
#         s_enc = len(encoders["substance"].classes_) // 2

#     # Run ML prediction
#     input_arr = np.array([[b_enc, e_enc, s_enc]])
#     pred = model.predict(input_arr)[0]
#     proba = model.predict_proba(input_arr)[0]
#     risk = target_encoder.inverse_transform([pred])[0]
#     confidence = float(np.max(proba) * 100)

#     probabilities = {
#         cls: round(float(p) * 100, 2)
#         for cls, p in zip(target_encoder.classes_, proba)
#     }

#     # Feature importances
#     importances = model.feature_importances_.tolist()
#     feature_importance = [
#         {"feature": "Bacteria", "importance": round(importances[0] * 100, 2)},
#         {"feature": "Enzyme", "importance": round(importances[1] * 100, 2)},
#         {"feature": "Substance", "importance": round(importances[2] * 100, 2)},
#     ]

#     # PubChem auto-fetch (no SMILES input needed from user)
#     pubchem_data = get_pubchem_data(req.drug_name)
#     description = ""
#     if pubchem_data.get("cid"):
#         description = get_pubchem_description(pubchem_data["cid"])

#     return {
#         "drug_name": req.drug_name,
#         "bacteria": req.bacteria,
#         "enzyme": req.enzyme,
#         "matched_substance": matched_substance,
#         "substance_found": substance_found,
#         "risk": risk,
#         "confidence": round(confidence, 2),
#         "probabilities": probabilities,
#         "feature_importance": feature_importance,
#         "pubchem_info": pubchem_data,
#         "drug_description": description,
#         "model_accuracy": round(model_data.get("accuracy", 0) * 100, 2),
#     }

# @app.get("/search/{query}")
# def search_substances(query: str):
#     if not model_data:
#         return {"results": []}
#     substance_list = model_data.get("substance_list", [])
#     q = query.lower()
#     matches = [s for s in substance_list if q in s.lower()]
#     fuzzy = difflib.get_close_matches(q, substance_list, n=5, cutoff=0.5)
#     all_matches = list(set(matches[:10] + fuzzy))
#     return {"results": sorted(all_matches)[:10]}









# """
# MicroBioTransform GNN - FastAPI Backend
# Serves predictions using the trained HeteroGNN model
# """

# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# import torch
# import json
# import numpy as np
# import pandas as pd
# import requests
# import difflib
# import os
# from pathlib import Path
# from model_gnn import get_model

# app = FastAPI(title="MicroBioTransform GNN API", version="1.0.0")
# app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
#                    allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

# PROCESSED = Path("processed")
# MODEL_DIR  = Path("model")
# RISK_NAMES = {0: "Low", 1: "Medium", 2: "High"}

# # ── Startup: load everything ──────────────────────────────────
# gnn_state   = {}

# def load_all():
#     print("Loading GNN model and graph data...")

#     # Index maps
#     with open(PROCESSED/"index_maps.json") as f:
#         maps = json.load(f)
#     gnn_state["drug2idx"] = maps["drug2idx"]
#     gnn_state["bac2idx"]  = maps["bac2idx"]
#     gnn_state["enz2idx"]  = maps["enz2idx"]

#     # Options
#     with open(PROCESSED/"options.json") as f:
#         opts = json.load(f)
#     gnn_state["options"] = opts

#     # Metadata
#     with open(MODEL_DIR/"gnn_metadata.json") as f:
#         meta = json.load(f)
#     gnn_state["metadata"] = meta

#     # Graph
#     data = torch.load(PROCESSED/"graph_data.pt", weights_only=False)
#     gnn_state["x_dict"] = {k: data[k].x for k in data.node_types}
#     gnn_state["edge_index_dict"] = {}
#     for et in data.edge_types:
#         if hasattr(data[et], "edge_index"):
#             gnn_state["edge_index_dict"][et] = data[et].edge_index

#     # Add reverse edges (same as model_gnn.py)
#     eid = gnn_state["edge_index_dict"]
#     if ('drug','interacts','bacteria') in eid:
#         eid[('bacteria','rev_interacts','drug')] = eid[('drug','interacts','bacteria')].flip(0)
#     if ('drug','impacts','bacteria') in eid:
#         eid[('bacteria','rev_impacts','drug')] = eid[('drug','impacts','bacteria')].flip(0)

#     # Model
#     model = get_model(hidden_dim=128, num_classes=3, dropout=0.3)
#     ckpt  = torch.load(MODEL_DIR/"gnn_model.pt", weights_only=False)
#     model.load_state_dict(ckpt["model_state"])
#     model.eval()
#     gnn_state["model"] = model

#     # Context data for graph explorer
#     try:
#         mbda = pd.read_csv(PROCESSED/"mbda.csv", low_memory=False)
#         gnn_state["mbda"] = mbda
#     except: gnn_state["mbda"] = pd.DataFrame()

#     try:
#         mmdr = pd.read_csv(PROCESSED/"mmdr.csv", low_memory=False)
#         gnn_state["mmdr"] = mmdr
#     except: gnn_state["mmdr"] = pd.DataFrame()

#     try:
#         dt = pd.read_csv(PROCESSED/"drug_targets.csv", low_memory=False)
#         gnn_state["drug_targets"] = dt
#     except: gnn_state["drug_targets"] = pd.DataFrame()

#     print(f"Model loaded. Test accuracy: {meta['test_accuracy']*100:.2f}%")

# load_all()

# # ── Helpers ───────────────────────────────────────────────────
# def fuzzy_match(name: str, options: list, cutoff=0.6):
#     name_lower = name.lower().strip()
#     if name_lower in options:
#         return name_lower, True
#     matches = difflib.get_close_matches(name_lower, options, n=1, cutoff=cutoff)
#     if matches:
#         return matches[0], True
#     for opt in options:
#         if name_lower in opt or opt in name_lower:
#             return opt, True
#     return name_lower, False

# def get_pubchem(drug_name: str) -> dict:
#     try:
#         url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{drug_name}/property/IsomericSMILES,MolecularFormula,MolecularWeight,IUPACName,XLogP/JSON"
#         r = requests.get(url, timeout=10)
#         if r.status_code == 200:
#             p = r.json()["PropertyTable"]["Properties"][0]
#             return {"cid": p.get("CID"), "smiles": p.get("IsomericSMILES",""),
#                     "formula": p.get("MolecularFormula",""), "weight": p.get("MolecularWeight",""),
#                     "iupac": p.get("IUPACName",""), "xlogp": p.get("XLogP","")}
#     except: pass
#     return {}

# def get_pubchem_desc(cid) -> str:
#     try:
#         r = requests.get(f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/description/JSON", timeout=8)
#         if r.status_code == 200:
#             for d in r.json().get("InformationList",{}).get("Information",[]):
#                 if "Description" in d and len(d["Description"]) > 30:
#                     return d["Description"][:400]
#     except: pass
#     return ""

# def get_diseases_for_bacteria(bacteria_name: str) -> list:
#     mbda = gnn_state.get("mbda", pd.DataFrame())
#     if mbda.empty: return []
#     rows = mbda[mbda["SpeciesName"].str.strip() == bacteria_name.strip()]
#     diseases = rows["Disease_Entry"].dropna().unique().tolist()
#     return sorted(diseases)[:10]


# def get_proteins_for_drug(drug_name: str) -> list:
#     dt = gnn_state.get("drug_targets", pd.DataFrame())
#     if dt.empty: return []
#     name_col = next((c for c in dt.columns if 'name' in c.lower() and 'drug' in c.lower()), None)
#     tgt_col  = next((c for c in dt.columns if 'target' in c.lower() and 'name' in c.lower()), None)
#     if not name_col or not tgt_col: return []
#     rows = dt[dt[name_col].astype(str).str.lower().str.contains(drug_name[:6].lower(), na=False)]
#     return rows[tgt_col].dropna().unique().tolist()[:8]

# # ── Request models ────────────────────────────────────────────
# class PredictRequest(BaseModel):
#     bacteria: str
#     enzyme:   str
#     drug_name: str

# # ── Endpoints ─────────────────────────────────────────────────
# @app.get("/")
# def root():
#     meta = gnn_state.get("metadata", {})
#     return {"status": "MicroBioTransform GNN API running",
#             "model": "HeteroGNN", "test_accuracy": meta.get("test_accuracy", 0),
#             "total_samples": meta.get("total_samples", 0)}

# @app.get("/options")
# def options():
#     return gnn_state.get("options", {"bacteria": [], "enzymes": [], "drugs": []})

# @app.post("/predict")
# def predict(req: PredictRequest):
#     drug2idx = gnn_state["drug2idx"]
#     bac2idx  = gnn_state["bac2idx"]
#     enz2idx  = gnn_state["enz2idx"]
#     model    = gnn_state["model"]
#     x_dict   = gnn_state["x_dict"]
#     eid      = gnn_state["edge_index_dict"]

#     # Match inputs
#     drug_matched, drug_found = fuzzy_match(req.drug_name, list(drug2idx.keys()))
#     bac_matched,  bac_found  = fuzzy_match(req.bacteria,  list(bac2idx.keys()))
#     enz_matched,  enz_found  = fuzzy_match(req.enzyme,    list(enz2idx.keys()))

#     if not bac_found:
#         raise HTTPException(400, f"Bacteria '{req.bacteria}' not found.")
#     if not enz_found:
#         raise HTTPException(400, f"Enzyme '{req.enzyme}' not found.")

#     d_idx = drug2idx.get(drug_matched, len(drug2idx) // 2)
#     b_idx = bac2idx[bac_matched]
#     e_idx = enz2idx[enz_matched]

#     drug_t = torch.tensor([d_idx], dtype=torch.long)
#     bac_t  = torch.tensor([b_idx], dtype=torch.long)
#     enz_t  = torch.tensor([e_idx], dtype=torch.long)

#     with torch.no_grad():
#         logits = model(x_dict, eid, drug_t, bac_t, enz_t)
#         probs  = torch.softmax(logits, dim=-1)[0].tolist()

#     pred_idx    = int(np.argmax(probs))
#     risk        = RISK_NAMES[pred_idx]
#     confidence  = round(probs[pred_idx] * 100, 2)
#     probabilities = {"Low": round(probs[0]*100,2), "Medium": round(probs[1]*100,2), "High": round(probs[2]*100,2)}

#     # PubChem
#     pubchem = get_pubchem(req.drug_name)
#     desc    = get_pubchem_desc(pubchem.get("cid")) if pubchem.get("cid") else ""

#     # Graph context
#     diseases   = get_diseases_for_bacteria(req.bacteria)
#     proteins    = get_proteins_for_drug(req.drug_name)

#     meta = gnn_state.get("metadata", {})

#     return {
#         "drug_name":       req.drug_name,
#         "bacteria":        req.bacteria,
#         "enzyme":          req.enzyme,
#         "drug_found":      drug_found,
#         "matched_drug":    drug_matched,
#         "risk":            risk,
#         "confidence":      confidence,
#         "probabilities":   probabilities,
#         "pubchem_info":    pubchem,
#         "drug_description": desc,
#         "diseases_linked": diseases,
#         "protein_targets": proteins,
#         "model_accuracy":  round(meta.get("test_accuracy", 0) * 100, 2),
#         "model_type":      "Heterogeneous GNN (3-layer SAGEConv)",
#         "graph_stats": {
#             "total_nodes": meta.get("node_counts", {}),
#             "training_edges": meta.get("total_samples", 0),
#             "datasets": ["gutMGene", "DrugMap", "MDIPID", "MiMeDB", "Tox21", "RetroRules"],
#         }
#     }

# @app.get("/search/{query}")
# def search(query: str):
#     drugs = gnn_state["options"].get("drugs", [])
#     q = query.lower()
#     exact   = [d for d in drugs if q in d.lower()][:8]
#     fuzzy   = difflib.get_close_matches(q, drugs, n=5, cutoff=0.5)
#     results = list(dict.fromkeys(exact + fuzzy))[:10]
#     return {"results": results}

# @app.get("/graph/neighbourhood/{bacteria}")
# def graph_neighbourhood(bacteria: str):
#     diseases   = get_diseases_for_bacteria(bacteria)
#     # metabolites = get_metabolites_for_bacteria(bacteria)
#     mbda = gnn_state.get("mbda", pd.DataFrame())
#     related_drugs = []
#     if not mbda.empty and "Drug_Name" in mbda.columns:
#         rows = mbda[mbda["SpeciesName"].str.strip() == bacteria.strip()]
#         related_drugs = rows["Drug_Name"].dropna().unique().tolist()[:8]
#     # return {"bacteria": bacteria, "diseases": diseases,
#     #         "metabolites": metabolites, "related_drugs": related_drugs}
    
#     return {"bacteria": bacteria, "diseases": diseases,
#             "related_drugs": related_drugs}

# @app.get("/graph/explorer")
# def graph_explorer():
#     """Return a subgraph for visualisation — top bacteria, diseases, drugs"""
#     mbda = gnn_state.get("mbda", pd.DataFrame())
#     interactions = None
#     try:
#         interactions = pd.read_csv(PROCESSED/"interactions.csv")
#     except: pass

#     nodes, edges = [], []
#     node_ids = set()

#     def add_node(nid, label, ntype, size=10):
#         if nid not in node_ids:
#             nodes.append({"id": nid, "label": label, "type": ntype, "size": size})
#             node_ids.add(nid)

#     # Top bacteria by interaction count
#     if interactions is not None:
#         top_bac = interactions["bacteria"].value_counts().head(15).index.tolist()
#         for b in top_bac:
#             add_node(f"b_{b}", b, "bacteria", 16)

#         # Top drugs for those bacteria
#         for b in top_bac[:8]:
#             top_drugs = interactions[interactions["bacteria"]==b]["drug"].value_counts().head(3).index.tolist()
#             for d in top_drugs:
#                 add_node(f"d_{d}", d, "drug", 12)
#                 risk = interactions[(interactions["bacteria"]==b)&(interactions["drug"]==d)]["risk"].mode()
#                 r = risk.iloc[0] if len(risk) else "Medium"
#                 edges.append({"source": f"d_{d}", "target": f"b_{b}", "risk": r})

#     # Disease links for top bacteria
#     if not mbda.empty:
#         for b in (top_bac[:6] if interactions is not None else []):
#             diseases = get_diseases_for_bacteria(b)[:3]
#             for dis in diseases:
#                 add_node(f"dis_{dis}", dis[:30], "disease", 8)
#                 edges.append({"source": f"b_{b}", "target": f"dis_{dis}", "risk": "neutral"})

#     return {"nodes": nodes, "edges": edges}











"""
MicroBioTransform GNN - FastAPI Backend
Serves predictions using the trained HeteroGNN model
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
import json
import numpy as np
import pandas as pd
import requests
import difflib
import os
import pickle
from pathlib import Path
from model_gnn import get_model

app = FastAPI(title="MicroBioTransform GNN API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

PROCESSED = Path("processed")
MODEL_DIR  = Path("model")
RISK_NAMES = {0: "Low", 1: "Medium", 2: "High"}

gnn_state = {}

def load_all():
    print("Loading GNN model and graph data...")

    # Index maps
    with open(PROCESSED/"index_maps.json") as f:
        maps = json.load(f)
    gnn_state["drug2idx"] = maps["drug2idx"]
    gnn_state["bac2idx"]  = maps["bac2idx"]
    gnn_state["enz2idx"]  = maps["enz2idx"]

    # Options
    with open(PROCESSED/"options.json") as f:
        opts = json.load(f)
    gnn_state["options"] = opts

    # Metadata
    with open(MODEL_DIR/"gnn_metadata.json") as f:
        meta = json.load(f)
    gnn_state["metadata"] = meta

    # Graph
    data = torch.load(PROCESSED/"graph_data.pt", weights_only=False)
    gnn_state["x_dict"] = {k: data[k].x for k in data.node_types}
    gnn_state["edge_index_dict"] = {}
    for et in data.edge_types:
        if hasattr(data[et], "edge_index"):
            gnn_state["edge_index_dict"][et] = data[et].edge_index

    # Reverse edges
    eid = gnn_state["edge_index_dict"]
    if ('drug','interacts','bacteria') in eid:
        eid[('bacteria','rev_interacts','drug')] = eid[('drug','interacts','bacteria')].flip(0)
    if ('drug','impacts','bacteria') in eid:
        eid[('bacteria','rev_impacts','drug')] = eid[('drug','impacts','bacteria')].flip(0)

    # GNN model
    model = get_model(hidden_dim=128, num_classes=3, dropout=0.3)
    ckpt  = torch.load(MODEL_DIR/"gnn_model.pt", weights_only=False)
    model.load_state_dict(ckpt["model_state"])
    model.eval()
    gnn_state["model"] = model

    # Context data
    try:
        mbda = pd.read_csv(PROCESSED/"mbda.csv", low_memory=False)
        gnn_state["mbda"] = mbda
    except: gnn_state["mbda"] = pd.DataFrame()

    try:
        mmdr = pd.read_csv(PROCESSED/"mmdr.csv", low_memory=False)
        gnn_state["mmdr"] = mmdr
    except: gnn_state["mmdr"] = pd.DataFrame()

    try:
        dt = pd.read_csv(PROCESSED/"drug_targets.csv", low_memory=False)
        gnn_state["drug_targets"] = dt
    except: gnn_state["drug_targets"] = pd.DataFrame()

    # Tox21 models
    try:
        with open(MODEL_DIR/"tox21_models.pkl","rb") as f:
            tox_data = pickle.load(f)
        gnn_state["tox21_models"]    = tox_data["models"]
        gnn_state["tox21_endpoints"] = tox_data["endpoints"]
        print(f"Tox21 models loaded: {len(tox_data['models'])} endpoints")
    except:
        print("Tox21 models not found. Run train_tox21.py first.")
        gnn_state["tox21_models"]    = {}
        gnn_state["tox21_endpoints"] = []

    print(f"Model loaded. Test accuracy: {meta['test_accuracy']*100:.2f}%")

load_all()

# ── Fingerprint helper ────────────────────────────────────────────
def smiles_to_fp(smiles, radius=2, nbits=2048):
    try:
        from rdkit import Chem
        from rdkit.Chem import AllChem
        mol = Chem.MolFromSmiles(str(smiles))
        if mol is None: return None
        fp = AllChem.GetMorganFingerprintAsBitVect(mol, radius, nBits=nbits)
        return np.array(fp).reshape(1, -1)
    except:
        return None

# ── Tox prediction core ───────────────────────────────────────────
def run_tox_prediction(smiles: str, drug_name: str) -> dict:
    fp = smiles_to_fp(smiles)
    if fp is None:
        raise HTTPException(400, "Could not process drug structure.")

    tox_models = gnn_state.get("tox21_models", {})
    if not tox_models:
        raise HTTPException(503, "Tox21 models not loaded. Run train_tox21.py first.")

    endpoint_results = []
    active_count     = 0

    for endpoint, model in tox_models.items():
        prob   = float(model.predict_proba(fp)[0][1])
        active = prob > 0.5
        if active: active_count += 1
        endpoint_results.append({
            "endpoint":    endpoint,
            "probability": round(prob * 100, 2),
            "active":      active
        })

    toxicity_score = round((active_count / len(tox_models)) * 100)

    return {
        "drug_name":        drug_name,
        "smiles":           smiles,
        "toxicity_score":   toxicity_score,
        "active_endpoints": active_count,
        "total_endpoints":  len(tox_models),
        "endpoints":        endpoint_results,
        "interpretation": (
            "High toxicity concern — multiple biological pathways activated."
            if toxicity_score > 60 else
            "Moderate concern — some pathways show elevated activity."
            if toxicity_score > 30 else
            "Low toxicity concern — minimal endpoint activation predicted."
        )
    }

# ── Helpers ───────────────────────────────────────────────────────
def fuzzy_match(name: str, options: list, cutoff=0.6):
    name_lower = name.lower().strip()
    if name_lower in options: return name_lower, True
    matches = difflib.get_close_matches(name_lower, options, n=1, cutoff=cutoff)
    if matches: return matches[0], True
    for opt in options:
        if name_lower in opt or opt in name_lower: return opt, True
    return name_lower, False

# def get_pubchem(drug_name: str) -> dict:
#     """Try multiple name variations to get PubChem data including SMILES."""
#     names_to_try = [
#         drug_name,
#         drug_name.lower(),
#         drug_name.replace("-", " "),
#         drug_name.replace(" ", "-"),
#     ]
#     for name in names_to_try:
#         try:
#             url = (
#                 f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/"
#                 f"{requests.utils.quote(name)}/property/"
#                 f"IsomericSMILES,CanonicalSMILES,MolecularFormula,"
#                 f"MolecularWeight,IUPACName,XLogP/JSON"
#             )
#             r = requests.get(url, timeout=10)
#             if r.status_code == 200:
#                 p = r.json()["PropertyTable"]["Properties"][0]
#                 # Prefer IsomericSMILES, fall back to CanonicalSMILES
#                 smiles = p.get("IsomericSMILES") or p.get("CanonicalSMILES") or ""
#                 if smiles:
#                     print(f"PubChem: found SMILES for '{name}'")
#                     return {
#                         "cid":     p.get("CID"),
#                         "smiles":  smiles,
#                         "formula": p.get("MolecularFormula", ""),
#                         "weight":  p.get("MolecularWeight", ""),
#                         "iupac":   p.get("IUPACName", ""),
#                         "xlogp":   p.get("XLogP", "")
#                     }
#         except Exception as e:
#             print(f"PubChem error for '{name}': {e}")
#             continue
#     print(f"PubChem: no SMILES found for '{drug_name}'")
#     return {}

def get_pubchem(drug_name: str) -> dict:
    names_to_try = [
        drug_name,
        drug_name.lower(),
        drug_name.replace("-", " "),
        drug_name.replace(" ", "-"),
    ]
    for name in names_to_try:
        try:
            url = (
                f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/"
                f"{requests.utils.quote(name)}/property/"
                f"IsomericSMILES,CanonicalSMILES,SMILES,"
                f"MolecularFormula,MolecularWeight,IUPACName,XLogP/JSON"
            )
            r = requests.get(url, timeout=10)
            if r.status_code == 200:
                p = r.json()["PropertyTable"]["Properties"][0]
                # Try all possible SMILES keys PubChem might return
                smiles = (
                    p.get("IsomericSMILES") or
                    p.get("CanonicalSMILES") or
                    p.get("SMILES") or
                    p.get("ConnectivitySMILES") or
                    ""
                )
                if smiles:
                    print(f"PubChem: found SMILES for '{name}': {smiles[:40]}")
                    return {
                        "cid":     p.get("CID"),
                        "smiles":  smiles,
                        "formula": p.get("MolecularFormula", ""),
                        "weight":  p.get("MolecularWeight", ""),
                        "iupac":   p.get("IUPACName", ""),
                        "xlogp":   p.get("XLogP", "")
                    }
        except Exception as e:
            print(f"PubChem error for '{name}': {e}")
            continue
    print(f"PubChem: no SMILES found for '{drug_name}'")
    return {}

def get_pubchem_desc(cid) -> str:
    try:
        r = requests.get(
            f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/description/JSON",
            timeout=8
        )
        if r.status_code == 200:
            for d in r.json().get("InformationList",{}).get("Information",[]):
                if "Description" in d and len(d["Description"]) > 30:
                    return d["Description"][:400]
    except: pass
    return ""

def get_diseases_for_bacteria(bacteria_name: str) -> list:
    mbda = gnn_state.get("mbda", pd.DataFrame())
    if mbda.empty: return []
    rows = mbda[mbda["SpeciesName"].str.strip() == bacteria_name.strip()]
    return sorted(rows["Disease_Entry"].dropna().unique().tolist())[:10]

def get_proteins_for_drug(drug_name: str) -> list:
    dt = gnn_state.get("drug_targets", pd.DataFrame())
    if dt.empty: return []
    name_col = next((c for c in dt.columns if 'name' in c.lower() and 'drug' in c.lower()), None)
    tgt_col  = next((c for c in dt.columns if 'target' in c.lower() and 'name' in c.lower()), None)
    if not name_col or not tgt_col: return []
    rows = dt[dt[name_col].astype(str).str.lower().str.contains(drug_name[:6].lower(), na=False)]
    return rows[tgt_col].dropna().unique().tolist()[:8]

# ── Request models ────────────────────────────────────────────────
class PredictRequest(BaseModel):
    bacteria:  str
    enzyme:    str
    drug_name: str

class ToxSmilesRequest(BaseModel):
    smiles:    str
    drug_name: str

# ── Endpoints ─────────────────────────────────────────────────────
@app.get("/")
def root():
    meta = gnn_state.get("metadata", {})
    return {
        "status":        "MicroBioTransform GNN API running",
        "model":         "HeteroGNN",
        "test_accuracy": meta.get("test_accuracy", 0),
        "total_samples": meta.get("total_samples", 0),
        "tox21_loaded":  len(gnn_state.get("tox21_models", {})) > 0
    }

@app.get("/options")
def options():
    return gnn_state.get("options", {"bacteria": [], "enzymes": [], "drugs": []})

@app.post("/predict")
def predict(req: PredictRequest):
    drug2idx = gnn_state["drug2idx"]
    bac2idx  = gnn_state["bac2idx"]
    enz2idx  = gnn_state["enz2idx"]
    model    = gnn_state["model"]
    x_dict   = gnn_state["x_dict"]
    eid      = gnn_state["edge_index_dict"]

    drug_matched, drug_found = fuzzy_match(req.drug_name, list(drug2idx.keys()))
    bac_matched,  bac_found  = fuzzy_match(req.bacteria,  list(bac2idx.keys()))
    enz_matched,  enz_found  = fuzzy_match(req.enzyme,    list(enz2idx.keys()))

    if not bac_found: raise HTTPException(400, f"Bacteria '{req.bacteria}' not found.")
    if not enz_found: raise HTTPException(400, f"Enzyme '{req.enzyme}' not found.")

    d_idx  = drug2idx.get(drug_matched, len(drug2idx) // 2)
    b_idx  = bac2idx[bac_matched]
    e_idx  = enz2idx[enz_matched]

    drug_t = torch.tensor([d_idx], dtype=torch.long)
    bac_t  = torch.tensor([b_idx], dtype=torch.long)
    enz_t  = torch.tensor([e_idx], dtype=torch.long)

    with torch.no_grad():
        logits = model(x_dict, eid, drug_t, bac_t, enz_t)
        probs  = torch.softmax(logits, dim=-1)[0].tolist()

    pred_idx      = int(np.argmax(probs))
    risk          = RISK_NAMES[pred_idx]
    confidence    = round(probs[pred_idx] * 100, 2)
    probabilities = {
        "Low":    round(probs[0]*100, 2),
        "Medium": round(probs[1]*100, 2),
        "High":   round(probs[2]*100, 2)
    }

    pubchem  = get_pubchem(req.drug_name)
    desc     = get_pubchem_desc(pubchem.get("cid")) if pubchem.get("cid") else ""
    diseases = get_diseases_for_bacteria(req.bacteria)
    proteins = get_proteins_for_drug(req.drug_name)
    meta     = gnn_state.get("metadata", {})

    return {
        "drug_name":        req.drug_name,
        "bacteria":         req.bacteria,
        "enzyme":           req.enzyme,
        "drug_found":       drug_found,
        "matched_drug":     drug_matched,
        "risk":             risk,
        "confidence":       confidence,
        "probabilities":    probabilities,
        "pubchem_info":     pubchem,
        "drug_description": desc,
        "diseases_linked":  diseases,
        "protein_targets":  proteins,
        "model_accuracy":   round(meta.get("test_accuracy", 0) * 100, 2),
        "model_type":       "Heterogeneous GNN (3-layer SAGEConv)",
        "graph_stats": {
            "total_nodes":    meta.get("node_counts", {}),
            "training_edges": meta.get("total_samples", 0),
            "datasets":       ["gutMGene","DrugMap","MDIPID","MiMeDB","Tox21","RetroRules"],
        }
    }

@app.get("/search/{query}")
def search(query: str):
    drugs   = gnn_state["options"].get("drugs", [])
    q       = query.lower()
    exact   = [d for d in drugs if q in d.lower()][:8]
    fuzzy   = difflib.get_close_matches(q, drugs, n=5, cutoff=0.5)
    results = list(dict.fromkeys(exact + fuzzy))[:10]
    return {"results": results}

# ── Toxicity by drug name ─────────────────────────────────────────
@app.get("/toxicity/{drug_name}")
def predict_toxicity(drug_name: str):
    pubchem = get_pubchem(drug_name)
    smiles  = pubchem.get("smiles", "")
    if not smiles:
        raise HTTPException(400, f"Could not find SMILES for '{drug_name}'.")
    return run_tox_prediction(smiles, drug_name)

# ── Toxicity by SMILES directly ───────────────────────────────────
@app.post("/toxicity-smiles")
def predict_toxicity_smiles(req: ToxSmilesRequest):
    if not req.smiles or not req.smiles.strip():
        raise HTTPException(400, "SMILES string is empty.")
    return run_tox_prediction(req.smiles, req.drug_name)

@app.get("/graph/neighbourhood/{bacteria}")
def graph_neighbourhood(bacteria: str):
    mbda = gnn_state.get("mbda", pd.DataFrame())
    related_drugs = []
    if not mbda.empty and "Drug_Name" in mbda.columns:
        rows = mbda[mbda["SpeciesName"].str.strip() == bacteria.strip()]
        related_drugs = rows["Drug_Name"].dropna().unique().tolist()[:8]
    return {
        "bacteria":      bacteria,
        "diseases":      get_diseases_for_bacteria(bacteria),
        "related_drugs": related_drugs
    }

@app.get("/graph/explorer")
def graph_explorer():
    mbda         = gnn_state.get("mbda", pd.DataFrame())
    interactions = None
    try: interactions = pd.read_csv(PROCESSED/"interactions.csv")
    except: pass

    nodes, edges, node_ids = [], [], set()

    def add_node(nid, label, ntype, size=10):
        if nid not in node_ids:
            nodes.append({"id": nid, "label": label, "type": ntype, "size": size})
            node_ids.add(nid)

    if interactions is not None:
        top_bac = interactions["bacteria"].value_counts().head(15).index.tolist()
        for b in top_bac:
            add_node(f"b_{b}", b, "bacteria", 16)
        for b in top_bac[:8]:
            top_drugs = interactions[interactions["bacteria"]==b]["drug"].value_counts().head(3).index.tolist()
            for d in top_drugs:
                add_node(f"d_{d}", d, "drug", 12)
                risk = interactions[(interactions["bacteria"]==b)&(interactions["drug"]==d)]["risk"].mode()
                r = risk.iloc[0] if len(risk) else "Medium"
                edges.append({"source": f"d_{d}", "target": f"b_{b}", "risk": r})

    if not mbda.empty:
        for b in (top_bac[:6] if interactions is not None else []):
            for dis in get_diseases_for_bacteria(b)[:3]:
                add_node(f"dis_{dis}", dis[:30], "disease", 8)
                edges.append({"source": f"b_{b}", "target": f"dis_{dis}", "risk": "neutral"})

    return {"nodes": nodes, "edges": edges}