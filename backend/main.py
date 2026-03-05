# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from typing import Optional
# import requests
# import json

# app = FastAPI(title="MicroBioTransform API", version="1.0.0")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # ── Models ──────────────────────────────────────────────────────────────────
# class PredictRequest(BaseModel):
#     smiles: Optional[str] = None
#     drug_name: Optional[str] = None
#     microbiome_profile: str = "healthy_western"

# class DrugSearchRequest(BaseModel):
#     query: str

# # ── Hardcoded Microbiome Profiles (from published literature) ────────────────
# MICROBIOME_PROFILES = {
#     "healthy_western": {
#         "label": "Healthy Western Diet",
#         "description": "Typical healthy adult on a Western diet",
#         "bacteria": {
#             "Bacteroides": 0.30, "Firmicutes": 0.45, "Prevotella": 0.05,
#             "Ruminococcus": 0.08, "Faecalibacterium": 0.07, "Bifidobacterium": 0.05
#         },
#         "enzyme_activity": {
#             "beta_glucuronidase": "HIGH", "azoreductase": "MODERATE",
#             "nitroreductase": "MODERATE", "bile_salt_hydrolase": "HIGH"
#         }
#     },
#     "high_fiber": {
#         "label": "High Fiber / Plant-Based",
#         "description": "Predominantly plant-based diet with high fibre intake",
#         "bacteria": {
#             "Prevotella": 0.35, "Ruminococcus": 0.20, "Faecalibacterium": 0.15,
#             "Bifidobacterium": 0.12, "Bacteroides": 0.12, "Firmicutes": 0.06
#         },
#         "enzyme_activity": {
#             "beta_glucuronidase": "LOW", "azoreductase": "HIGH",
#             "nitroreductase": "LOW", "bile_salt_hydrolase": "MODERATE"
#         }
#     },
#     "post_antibiotic": {
#         "label": "Post-Antibiotic Disrupted",
#         "description": "Dysbiotic microbiome following antibiotic treatment",
#         "bacteria": {
#             "Enterococcus": 0.35, "Proteobacteria": 0.30, "Bacteroides": 0.15,
#             "Firmicutes": 0.10, "Bifidobacterium": 0.05, "Ruminococcus": 0.05
#         },
#         "enzyme_activity": {
#             "beta_glucuronidase": "LOW", "azoreductase": "LOW",
#             "nitroreductase": "HIGH", "bile_salt_hydrolase": "LOW"
#         }
#     },
#     "ibd": {
#         "label": "Inflammatory Bowel Condition",
#         "description": "Gut microbiome in inflammatory bowel disease",
#         "bacteria": {
#             "Proteobacteria": 0.40, "Bacteroides": 0.25, "Firmicutes": 0.15,
#             "Faecalibacterium": 0.05, "Bifidobacterium": 0.08, "Ruminococcus": 0.07
#         },
#         "enzyme_activity": {
#             "beta_glucuronidase": "HIGH", "azoreductase": "LOW",
#             "nitroreductase": "HIGH", "bile_salt_hydrolase": "LOW"
#         }
#     },
#     "elderly": {
#         "label": "Elderly Microbiome",
#         "description": "Typical gut microbiome in adults over 65",
#         "bacteria": {
#             "Bacteroides": 0.35, "Firmicutes": 0.30, "Proteobacteria": 0.15,
#             "Bifidobacterium": 0.08, "Ruminococcus": 0.07, "Faecalibacterium": 0.05
#         },
#         "enzyme_activity": {
#             "beta_glucuronidase": "MODERATE", "azoreductase": "LOW",
#             "nitroreductase": "MODERATE", "bile_salt_hydrolase": "MODERATE"
#         }
#     }
# }

# # ── Biotransformation Rules (from RetroRules / literature) ───────────────────
# TRANSFORMATION_RULES = [
#     {
#         "id": "TR001",
#         "enzyme": "Beta-Glucuronidase",
#         "ec": "3.2.1.31",
#         "bacteria": ["Bacteroides", "Escherichia", "Clostridium"],
#         "reaction": "Hydrolysis of glucuronide conjugates",
#         "substrate_pattern": "glucuronide",
#         "product_note": "Regenerates aglycone (active/toxic parent compound)",
#         "clinical_relevance": "Can reactivate glucuronidated drugs like irinotecan, NSAIDs",
#         "risk": "HIGH"
#     },
#     {
#         "id": "TR002",
#         "enzyme": "Azoreductase",
#         "ec": "1.7.1.6",
#         "bacteria": ["Bacteroides", "Clostridium", "Eubacterium"],
#         "reaction": "Reductive cleavage of azo bonds (-N=N-)",
#         "substrate_pattern": "azo",
#         "product_note": "Cleaves prodrugs like sulfasalazine to release active 5-ASA",
#         "clinical_relevance": "Activates azo prodrugs for IBD treatment",
#         "risk": "MODERATE"
#     },
#     {
#         "id": "TR003",
#         "enzyme": "Nitroreductase",
#         "ec": "1.6.6.7",
#         "bacteria": ["Clostridium", "Bacteroides", "Enterococcus"],
#         "reaction": "Reduction of nitro groups (-NO2) to amines (-NH2)",
#         "substrate_pattern": "nitro",
#         "product_note": "Can produce toxic aromatic amines from nitro compounds",
#         "clinical_relevance": "Metronidazole activation; nitro-NSAID toxicity",
#         "risk": "HIGH"
#     },
#     {
#         "id": "TR004",
#         "enzyme": "Bile Salt Hydrolase",
#         "ec": "3.5.1.24",
#         "bacteria": ["Lactobacillus", "Bifidobacterium", "Bacteroides"],
#         "reaction": "Deconjugation of bile acids",
#         "substrate_pattern": "bile",
#         "product_note": "Alters enterohepatic circulation affecting drug absorption",
#         "clinical_relevance": "Affects bioavailability of lipophilic drugs",
#         "risk": "MODERATE"
#     },
#     {
#         "id": "TR005",
#         "enzyme": "Sulfatase",
#         "ec": "3.1.6.1",
#         "bacteria": ["Bacteroides", "Fusobacterium"],
#         "reaction": "Hydrolysis of sulfate esters",
#         "substrate_pattern": "sulfate",
#         "product_note": "Deconjugates sulfated metabolites similar to glucuronidase",
#         "clinical_relevance": "Reactivates sulfate-conjugated steroids and drugs",
#         "risk": "MODERATE"
#     }
# ]

# # ── GutMGene-based Drug-Microbe associations ─────────────────────────────────
# DRUG_MICROBE_DB = {
#     "irinotecan": {
#         "microbes": ["Bacteroides", "Clostridium"],
#         "transformations": ["TR001"],
#         "effect": "Beta-glucuronidase converts SN-38-glucuronide back to toxic SN-38, causing GI toxicity",
#         "clinical_impact": "Severe diarrhea in chemotherapy patients"
#     },
#     "sulfasalazine": {
#         "microbes": ["Bacteroides", "Eubacterium"],
#         "transformations": ["TR002"],
#         "effect": "Azoreductase cleaves azo bond releasing active 5-aminosalicylic acid",
#         "clinical_impact": "Required for therapeutic activation — prodrug design"
#     },
#     "metronidazole": {
#         "microbes": ["Clostridium", "Bacteroides"],
#         "transformations": ["TR003"],
#         "effect": "Nitroreductase activates the nitro group for antimicrobial activity",
#         "clinical_impact": "Necessary for antibiotic efficacy against anaerobes"
#     },
#     "digoxin": {
#         "microbes": ["Eggerthella lenta"],
#         "transformations": [],
#         "effect": "Cardiac glycoside reduction by cgr operon in Eggerthella lenta",
#         "clinical_impact": "Reduces drug bioavailability significantly in ~10% of patients"
#     },
#     "levodopa": {
#         "microbes": ["Enterococcus faecalis", "Enterococcus faecium"],
#         "transformations": [],
#         "effect": "Decarboxylation of levodopa to dopamine in the gut before absorption",
#         "clinical_impact": "Reduces CNS drug availability in Parkinson's patients"
#     }
# }

# # ── Helper: Get SMILES from drug name via PubChem ───────────────────────────
# def get_smiles_from_name(drug_name: str) -> Optional[str]:
#     try:
#         url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{drug_name}/property/IsomericSMILES/JSON"
#         response = requests.get(url, timeout=10)
#         if response.status_code == 200:
#             data = response.json()
#             return data["PropertyTable"]["Properties"][0]["IsomericSMILES"]
#     except:
#         pass
#     return None

# # ── Helper: Get drug info from PubChem ──────────────────────────────────────
# def get_drug_info(drug_name: str) -> dict:
#     try:
#         url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{drug_name}/property/IsomericSMILES,MolecularFormula,MolecularWeight,IUPACName/JSON"
#         response = requests.get(url, timeout=10)
#         if response.status_code == 200:
#             data = response.json()
#             props = data["PropertyTable"]["Properties"][0]
#             return {
#                 "smiles": props.get("IsomericSMILES", ""),
#                 "formula": props.get("MolecularFormula", ""),
#                 "weight": props.get("MolecularWeight", ""),
#                 "iupac": props.get("IUPACName", ""),
#                 "cid": props.get("CID", "")
#             }
#     except:
#         pass
#     return {}

# # ── Helper: Predict transformations from SMILES ──────────────────────────────
# def predict_transformations(smiles: str, profile: dict) -> list:
#     results = []
#     smiles_lower = smiles.lower()
#     enzyme_activity = profile.get("enzyme_activity", {})

#     checks = [
#         ("glucuronide", "TR001", "beta_glucuronidase"),
#         ("azo", "TR002", "azoreductase"),
#         ("nitro", "TR003", "nitroreductase"),
#         ("bile", "TR004", "bile_salt_hydrolase"),
#         ("sulfate", "TR005", "beta_glucuronidase"),
#     ]

#     # SMARTS-like structural hints in SMILES
#     structural_hints = {
#         "TR001": ["OC1OC", "O[C@@H]1", "glucur", "C(=O)O"],
#         "TR002": ["/N=N/", "N=N", "c1ccc(/N=N/"],
#         "TR003": ["[N+](=O)[O-]", "N(=O)=O", "NO2"],
#         "TR004": ["NC(=O)", "C(=O)N"],
#         "TR005": ["OS(=O)", "S(=O)(=O)O"],
#     }

#     for rule in TRANSFORMATION_RULES:
#         rule_id = rule["id"]
#         hints = structural_hints.get(rule_id, [])
#         matched = any(hint.lower() in smiles for hint in hints)

#         enzyme_key = {
#             "TR001": "beta_glucuronidase",
#             "TR002": "azoreductase",
#             "TR003": "nitroreductase",
#             "TR004": "bile_salt_hydrolase",
#             "TR005": "beta_glucuronidase"
#         }.get(rule_id, "")

#         activity = enzyme_activity.get(enzyme_key, "LOW")

#         # Score confidence
#         if matched and activity == "HIGH":
#             confidence = "HIGH"
#         elif matched and activity == "MODERATE":
#             confidence = "MODERATE"
#         elif matched:
#             confidence = "LOW"
#         elif activity == "HIGH":
#             confidence = "LOW"
#         else:
#             continue

#         results.append({
#             **rule,
#             "confidence": confidence,
#             "enzyme_activity_in_profile": activity,
#             "structural_match": matched
#         })

#     return results

# # ── Endpoints ────────────────────────────────────────────────────────────────

# @app.get("/")
# def root():
#     return {"message": "MicroBioTransform API is running", "version": "1.0.0"}

# @app.get("/profiles")
# def get_profiles():
#     return {k: {"label": v["label"], "description": v["description"]} 
#             for k, v in MICROBIOME_PROFILES.items()}

# @app.post("/predict")
# def predict(req: PredictRequest):
#     smiles = req.smiles
#     drug_name = req.drug_name
#     drug_info = {}

#     # Resolve drug name to SMILES
#     if drug_name and not smiles:
#         drug_info = get_drug_info(drug_name)
#         smiles = drug_info.get("smiles", "")

#     if not smiles:
#         raise HTTPException(status_code=400, detail="Could not resolve SMILES. Try entering SMILES directly.")

#     profile_key = req.microbiome_profile
#     if profile_key not in MICROBIOME_PROFILES:
#         raise HTTPException(status_code=400, detail="Invalid microbiome profile")

#     profile = MICROBIOME_PROFILES[profile_key]
#     transformations = predict_transformations(smiles, profile)

#     # Check known drug database
#     known_info = None
#     if drug_name:
#         known_info = DRUG_MICROBE_DB.get(drug_name.lower())

#     # Overall risk score
#     risk_scores = {"HIGH": 3, "MODERATE": 2, "LOW": 1}
#     if transformations:
#         avg = sum(risk_scores.get(t["confidence"], 0) for t in transformations) / len(transformations)
#         overall_risk = "HIGH" if avg >= 2.5 else "MODERATE" if avg >= 1.5 else "LOW"
#     else:
#         overall_risk = "MINIMAL"

#     return {
#         "drug_name": drug_name,
#         "smiles": smiles,
#         "drug_info": drug_info,
#         "microbiome_profile": {
#             "key": profile_key,
#             "label": profile["label"],
#             "bacteria": profile["bacteria"],
#             "enzyme_activity": profile["enzyme_activity"]
#         },
#         "predicted_transformations": transformations,
#         "known_interactions": known_info,
#         "overall_risk": overall_risk,
#         "confidence_note": "Predictions based on structural analysis + microbiome enzyme activity profiles from published literature"
#     }

# @app.get("/drug/{drug_name}")
# def get_drug(drug_name: str):
#     info = get_drug_info(drug_name)
#     if not info:
#         raise HTTPException(status_code=404, detail="Drug not found in PubChem")
#     known = DRUG_MICROBE_DB.get(drug_name.lower(), {})
#     return {"drug_name": drug_name, "pubchem_info": info, "known_microbiome_interactions": known}

# @app.get("/drugs/known")
# def get_known_drugs():
#     return {"known_drugs": list(DRUG_MICROBE_DB.keys())}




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
from pathlib import Path
from model_gnn import get_model

app = FastAPI(title="MicroBioTransform GNN API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

PROCESSED = Path("processed")
MODEL_DIR  = Path("model")
RISK_NAMES = {0: "Low", 1: "Medium", 2: "High"}

# ── Startup: load everything ──────────────────────────────────
gnn_state   = {}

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

    # Add reverse edges (same as model_gnn.py)
    eid = gnn_state["edge_index_dict"]
    if ('drug','interacts','bacteria') in eid:
        eid[('bacteria','rev_interacts','drug')] = eid[('drug','interacts','bacteria')].flip(0)
    if ('drug','impacts','bacteria') in eid:
        eid[('bacteria','rev_impacts','drug')] = eid[('drug','impacts','bacteria')].flip(0)

    # Model
    model = get_model(hidden_dim=128, num_classes=3, dropout=0.3)
    ckpt  = torch.load(MODEL_DIR/"gnn_model.pt", weights_only=False)
    model.load_state_dict(ckpt["model_state"])
    model.eval()
    gnn_state["model"] = model

    # Context data for graph explorer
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

    print(f"Model loaded. Test accuracy: {meta['test_accuracy']*100:.2f}%")

load_all()

# ── Helpers ───────────────────────────────────────────────────
def fuzzy_match(name: str, options: list, cutoff=0.6):
    name_lower = name.lower().strip()
    if name_lower in options:
        return name_lower, True
    matches = difflib.get_close_matches(name_lower, options, n=1, cutoff=cutoff)
    if matches:
        return matches[0], True
    for opt in options:
        if name_lower in opt or opt in name_lower:
            return opt, True
    return name_lower, False

def get_pubchem(drug_name: str) -> dict:
    try:
        url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{drug_name}/property/IsomericSMILES,MolecularFormula,MolecularWeight,IUPACName,XLogP/JSON"
        r = requests.get(url, timeout=10)
        if r.status_code == 200:
            p = r.json()["PropertyTable"]["Properties"][0]
            return {"cid": p.get("CID"), "smiles": p.get("IsomericSMILES",""),
                    "formula": p.get("MolecularFormula",""), "weight": p.get("MolecularWeight",""),
                    "iupac": p.get("IUPACName",""), "xlogp": p.get("XLogP","")}
    except: pass
    return {}

def get_pubchem_desc(cid) -> str:
    try:
        r = requests.get(f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/description/JSON", timeout=8)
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
    diseases = rows["Disease_Entry"].dropna().unique().tolist()
    return sorted(diseases)[:10]


def get_proteins_for_drug(drug_name: str) -> list:
    dt = gnn_state.get("drug_targets", pd.DataFrame())
    if dt.empty: return []
    name_col = next((c for c in dt.columns if 'name' in c.lower() and 'drug' in c.lower()), None)
    tgt_col  = next((c for c in dt.columns if 'target' in c.lower() and 'name' in c.lower()), None)
    if not name_col or not tgt_col: return []
    rows = dt[dt[name_col].astype(str).str.lower().str.contains(drug_name[:6].lower(), na=False)]
    return rows[tgt_col].dropna().unique().tolist()[:8]

# ── Request models ────────────────────────────────────────────
class PredictRequest(BaseModel):
    bacteria: str
    enzyme:   str
    drug_name: str

# ── Endpoints ─────────────────────────────────────────────────
@app.get("/")
def root():
    meta = gnn_state.get("metadata", {})
    return {"status": "MicroBioTransform GNN API running",
            "model": "HeteroGNN", "test_accuracy": meta.get("test_accuracy", 0),
            "total_samples": meta.get("total_samples", 0)}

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

    # Match inputs
    drug_matched, drug_found = fuzzy_match(req.drug_name, list(drug2idx.keys()))
    bac_matched,  bac_found  = fuzzy_match(req.bacteria,  list(bac2idx.keys()))
    enz_matched,  enz_found  = fuzzy_match(req.enzyme,    list(enz2idx.keys()))

    if not bac_found:
        raise HTTPException(400, f"Bacteria '{req.bacteria}' not found.")
    if not enz_found:
        raise HTTPException(400, f"Enzyme '{req.enzyme}' not found.")

    d_idx = drug2idx.get(drug_matched, len(drug2idx) // 2)
    b_idx = bac2idx[bac_matched]
    e_idx = enz2idx[enz_matched]

    drug_t = torch.tensor([d_idx], dtype=torch.long)
    bac_t  = torch.tensor([b_idx], dtype=torch.long)
    enz_t  = torch.tensor([e_idx], dtype=torch.long)

    with torch.no_grad():
        logits = model(x_dict, eid, drug_t, bac_t, enz_t)
        probs  = torch.softmax(logits, dim=-1)[0].tolist()

    pred_idx    = int(np.argmax(probs))
    risk        = RISK_NAMES[pred_idx]
    confidence  = round(probs[pred_idx] * 100, 2)
    probabilities = {"Low": round(probs[0]*100,2), "Medium": round(probs[1]*100,2), "High": round(probs[2]*100,2)}

    # PubChem
    pubchem = get_pubchem(req.drug_name)
    desc    = get_pubchem_desc(pubchem.get("cid")) if pubchem.get("cid") else ""

    # Graph context
    diseases   = get_diseases_for_bacteria(req.bacteria)
    proteins    = get_proteins_for_drug(req.drug_name)

    meta = gnn_state.get("metadata", {})

    return {
        "drug_name":       req.drug_name,
        "bacteria":        req.bacteria,
        "enzyme":          req.enzyme,
        "drug_found":      drug_found,
        "matched_drug":    drug_matched,
        "risk":            risk,
        "confidence":      confidence,
        "probabilities":   probabilities,
        "pubchem_info":    pubchem,
        "drug_description": desc,
        "diseases_linked": diseases,
        "protein_targets": proteins,
        "model_accuracy":  round(meta.get("test_accuracy", 0) * 100, 2),
        "model_type":      "Heterogeneous GNN (3-layer SAGEConv)",
        "graph_stats": {
            "total_nodes": meta.get("node_counts", {}),
            "training_edges": meta.get("total_samples", 0),
            "datasets": ["gutMGene", "DrugMap", "MDIPID", "MiMeDB", "Tox21", "RetroRules"],
        }
    }

@app.get("/search/{query}")
def search(query: str):
    drugs = gnn_state["options"].get("drugs", [])
    q = query.lower()
    exact   = [d for d in drugs if q in d.lower()][:8]
    fuzzy   = difflib.get_close_matches(q, drugs, n=5, cutoff=0.5)
    results = list(dict.fromkeys(exact + fuzzy))[:10]
    return {"results": results}

@app.get("/graph/neighbourhood/{bacteria}")
def graph_neighbourhood(bacteria: str):
    diseases   = get_diseases_for_bacteria(bacteria)
    # metabolites = get_metabolites_for_bacteria(bacteria)
    mbda = gnn_state.get("mbda", pd.DataFrame())
    related_drugs = []
    if not mbda.empty and "Drug_Name" in mbda.columns:
        rows = mbda[mbda["SpeciesName"].str.strip() == bacteria.strip()]
        related_drugs = rows["Drug_Name"].dropna().unique().tolist()[:8]
    # return {"bacteria": bacteria, "diseases": diseases,
    #         "metabolites": metabolites, "related_drugs": related_drugs}
    
    return {"bacteria": bacteria, "diseases": diseases,
            "related_drugs": related_drugs}

@app.get("/graph/explorer")
def graph_explorer():
    """Return a subgraph for visualisation — top bacteria, diseases, drugs"""
    mbda = gnn_state.get("mbda", pd.DataFrame())
    interactions = None
    try:
        interactions = pd.read_csv(PROCESSED/"interactions.csv")
    except: pass

    nodes, edges = [], []
    node_ids = set()

    def add_node(nid, label, ntype, size=10):
        if nid not in node_ids:
            nodes.append({"id": nid, "label": label, "type": ntype, "size": size})
            node_ids.add(nid)

    # Top bacteria by interaction count
    if interactions is not None:
        top_bac = interactions["bacteria"].value_counts().head(15).index.tolist()
        for b in top_bac:
            add_node(f"b_{b}", b, "bacteria", 16)

        # Top drugs for those bacteria
        for b in top_bac[:8]:
            top_drugs = interactions[interactions["bacteria"]==b]["drug"].value_counts().head(3).index.tolist()
            for d in top_drugs:
                add_node(f"d_{d}", d, "drug", 12)
                risk = interactions[(interactions["bacteria"]==b)&(interactions["drug"]==d)]["risk"].mode()
                r = risk.iloc[0] if len(risk) else "Medium"
                edges.append({"source": f"d_{d}", "target": f"b_{b}", "risk": r})

    # Disease links for top bacteria
    if not mbda.empty:
        for b in (top_bac[:6] if interactions is not None else []):
            diseases = get_diseases_for_bacteria(b)[:3]
            for dis in diseases:
                add_node(f"dis_{dis}", dis[:30], "disease", 8)
                edges.append({"source": f"b_{b}", "target": f"dis_{dis}", "risk": "neutral"})

    return {"nodes": nodes, "edges": edges}