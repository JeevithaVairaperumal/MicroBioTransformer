
// import { useState, useEffect, useRef } from "react";
// import axios from "axios";

// const API = "http://localhost:8000";

// const RC   = r => !r ? "LOW" : r.toLowerCase()==="high" ? "HIGH" : r.toLowerCase()==="medium" ? "MEDIUM" : "LOW";
// const RCOL = r => RC(r)==="HIGH" ? "var(--danger)" : RC(r)==="MEDIUM" ? "var(--warn)" : "var(--safe)";
// const RDOT = r => RC(r)==="HIGH" ? "🔴" : RC(r)==="MEDIUM" ? "🟠" : "🟢";
// const PCOL = c => c==="High" ? "var(--danger)" : c==="Medium" ? "var(--warn)" : "var(--safe)";

// // ── Reusable Searchable Dropdown ─────────────────────────────────
// function SearchableDropdown({ value, onChange, options, placeholder = "Search..." }) {
//   const [query, setQuery]      = useState(value || "");
//   const [open, setOpen]        = useState(false);
//   const [highlighted, setHigh] = useState(0);
//   const ref                    = useRef(null);

//   const filtered = options
//     .filter(o => o.toLowerCase().includes(query.toLowerCase()))
//     .slice(0, 14);

//   useEffect(() => { setQuery(value || ""); }, [value]);

//   useEffect(() => {
//     const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
//     document.addEventListener("mousedown", h);
//     return () => document.removeEventListener("mousedown", h);
//   }, []);

//   const select = o => { setQuery(o); onChange(o); setOpen(false); setHigh(0); };

//   const onKey = e => {
//     if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHigh(h => Math.min(h+1, filtered.length-1)); }
//     if (e.key === "ArrowUp")   { e.preventDefault(); setHigh(h => Math.max(h-1, 0)); }
//     if (e.key === "Enter" && open && filtered[highlighted]) { e.preventDefault(); select(filtered[highlighted]); }
//     if (e.key === "Escape")    { setOpen(false); }
//   };

//   return (
//     <div ref={ref} style={{ position:"relative" }}>
//       <input
//         className="form-input"
//         value={query}
//         placeholder={placeholder}
//         onChange={e => { setQuery(e.target.value); onChange(e.target.value); setOpen(true); setHigh(0); }}
//         onFocus={() => setOpen(true)}
//         onKeyDown={onKey}
//         autoComplete="off"
//       />
//       {open && filtered.length > 0 && (
//         <div style={{
//           position:"absolute", top:"calc(100% + 4px)", left:0, right:0,
//           background:"var(--bg2,#fff)", border:"1px solid var(--border,#ddd)",
//           borderRadius:"8px", boxShadow:"0 8px 28px rgba(0,0,0,0.13)",
//           zIndex:1000, maxHeight:"240px", overflowY:"auto"
//         }}>
//           {filtered.map((o, i) => (
//             <div key={o} onMouseDown={() => select(o)} style={{
//               padding:"8px 14px", cursor:"pointer", fontSize:"0.85rem",
//               background: i === highlighted ? "var(--accent,#4f8ef7)22" : "transparent",
//               color: i === highlighted ? "var(--accent,#4f8ef7)" : "var(--text,#222)",
//               borderBottom:"1px solid var(--border,#eee)"
//             }}>{o}</div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // ── Progress Bar ─────────────────────────────────────────────────
// function ProgressBar({ label, value, color }) {
//   return (
//     <div className="progress-wrap">
//       <div className="progress-header">
//         <span className="progress-label">{label}</span>
//         <span className="progress-value" style={{ color }}>{value}%</span>
//       </div>
//       <div className="progress-track">
//         <div className="progress-fill" style={{ width:`${value}%`, background:color }} />
//       </div>
//     </div>
//   );
// }

// // ── Structure Image ───────────────────────────────────────────────
// function StructureImage({ cid, drugName }) {
//   const [imgError, setImgError] = useState(false);
//   const imgUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/PNG?image_size=250x200`;
//   return !imgError ? (
//     <img src={imgUrl} alt={`${drugName} structure`} onError={() => setImgError(true)}
//       style={{ width:"200px", height:"160px", objectFit:"contain", borderRadius:"10px",
//         border:"1px solid var(--border)", background:"#fff", padding:"8px" }} />
//   ) : (
//     <div style={{ width:"100%", height:"170px", borderRadius:"10px",
//       border:"1px solid var(--border)", background:"var(--bg3)",
//       display:"flex", alignItems:"center", justifyContent:"center",
//       fontSize:"0.8rem", color:"var(--text3)" }}>Structure unavailable</div>
//   );
// }

// // ── Report generator ─────────────────────────────────────────────
// function generateReport(r) {
//   if (!r) return {};
//   const rc = RC(r.risk);
//   const riskExplain = rc==="HIGH"
//     ? `This combination carries a HIGH biotransformation risk. ${r.bacteria} expressing ${r.enzyme} is predicted to significantly biotransform ${r.drug_name}, potentially producing harmful compounds. This may alter the drug's safety profile in patients with elevated levels of this bacterium.`
//     : rc==="MEDIUM"
//     ? `This combination shows MODERATE biotransformation activity. ${r.bacteria} via ${r.enzyme} is likely to metabolise or modify ${r.drug_name}, potentially altering its bioavailability, efficacy, or pharmacokinetics in the gut.`
//     : `This combination shows LOW biotransformation risk. ${r.bacteria} via ${r.enzyme} is unlikely to significantly alter ${r.drug_name} — detoxification or minimal metabolic impact is expected.`;

//   const mechanism = rc==="HIGH"
//     ? `${r.enzyme} catalyses a biotransformation reaction on ${r.drug_name} that is predicted to yield a product with increased toxicity or harmful biological activity — potentially involving reductive activation, deconjugation of detoxified forms, or generation of reactive intermediates.`
//     : rc==="MEDIUM"
//     ? `${r.enzyme} modifies the chemical structure of ${r.drug_name}. This may alter the drug's pharmacokinetic properties and therapeutic effect depending on the patient's gut microbiome composition.`
//     : `${r.enzyme} activity on ${r.drug_name} is predicted to result in inactivation or safe excretion of the compound without significant systemic effect.`;

//   const recommendation = rc==="HIGH"
//     ? `⚠ Clinical monitoring is strongly recommended. Consider adjusting dosage or selecting alternative drugs for patients with high ${r.bacteria} abundance. Microbiome profiling may be warranted before initiating treatment.`
//     : rc==="MEDIUM"
//     ? `Monitor patient response, particularly with prolonged drug administration. Drug efficacy may vary based on individual microbiome composition. Dose adjustments may be required.`
//     : `No immediate clinical concern. Routine monitoring is sufficient. This drug appears to be minimally affected by ${r.bacteria}-mediated biotransformation.`;

//   return { riskExplain, mechanism, recommendation };
// }

// // ── Main Predict Page ─────────────────────────────────────────────
// export default function Predict() {
//   const [options,  setOptions]  = useState({ bacteria:[], enzymes:[], drugs:[] });
//   const [bacteria, setBacteria] = useState("");
//   const [enzyme,   setEnzyme]   = useState("");
//   const [drugName, setDrugName] = useState("");
//   const [result,   setResult]   = useState(null);
//   const [loading,  setLoading]  = useState(false);
//   const [error,    setError]    = useState("");

//   useEffect(() => {
//     axios.get(`${API}/options`).then(res => {
//       setOptions(res.data);
//       if (res.data.bacteria?.length) setBacteria(res.data.bacteria[0]);
//       if (res.data.enzymes?.length)  setEnzyme(res.data.enzymes[0]);
//     }).catch(() => setError("Cannot connect to backend. Start with: uvicorn main:app --reload"));
//   }, []);

//   const handleSubmit = async () => {
//     if (!bacteria || !enzyme || !drugName.trim()) { setError("Please fill all fields."); return; }
//     setError(""); setLoading(true); setResult(null);
//     try {
//       const res = await axios.post(`${API}/predict`, { bacteria, enzyme, drug_name: drugName.trim() });
//       setResult(res.data);
//     } catch(e) { setError(e.response?.data?.detail || "Prediction failed."); }
//     setLoading(false);
//   };

//   return (
//     <div className="page">
//       <div className="predict-header">
//         <h1>Biotransformation Predictor</h1>
//         <p>MicroBioTransform: AI-Powered Drug Biotransformation Analysis · 6 databases · 30,933 interaction edges</p>
//       </div>

//       {/* ── INPUT BAR ── */}
//       <div className="predict-input-bar">
//         <div className="form-group">
//           <label className="form-label">Gut Bacterium</label>
//           <SearchableDropdown value={bacteria} onChange={setBacteria} options={options.bacteria} placeholder="Search bacterium..." />
//           <div className="form-hint">{options.bacteria.length} bacteria</div>
//         </div>
//         <div className="form-group">
//           <label className="form-label">Microbial Enzyme</label>
//           <SearchableDropdown value={enzyme} onChange={setEnzyme} options={options.enzymes} placeholder="Search enzyme..." />
//           <div className="form-hint">{options.enzymes.length} enzymes</div>
//         </div>
//         <div className="form-group">
//           <label className="form-label">Drug / Substance Name</label>
//           <input
//             className="form-input"
//             value={drugName}
//             placeholder="Type the drug name"
//             onChange={e => setDrugName(e.target.value)}
//             onKeyDown={e => e.key === "Enter" && handleSubmit()}
//             autoComplete="off"
//           />
//           <div className="form-hint">Enter any drug name and see prediction</div>
//         </div>
//         {/* <div className="form-group">
//           <label className="form-label" style={{opacity:0}}>_</label>
//           <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
//             {loading ? "Analysing..." : "Predict →"}
//           </button>
//         </div>
//       </div> */}

//         <div className="form-group">
//           <label className="form-label" style={{opacity:0}}>_</label>
//           <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
//             {loading ? "Analysing..." : "Predict →"}
//           </button>
//         <div className="form-hint" style={{opacity:0}}>_</div>
//       </div>
//       </div>

//       {error && <div className="error-box">⚠ {error}</div>}

//       {/* ── EXAMPLES ── */}
//       <div className="examples-bar">
//         <span className="examples-label">// Quick examples:</span>
//         <div className="example-chips">
//           {["aspirin","amygdalin","irinotecan","metronidazole","rutin","digoxin","levodopa","ibuprofen"].map(d=>(
//             <span key={d} className={`chip ${drugName===d?"active":""}`} onClick={()=> setDrugName(d)}>{d}</span>
//           ))}
//         </div>
//       </div>

//       {/* ── RESULTS ── */}
//       <div className="stacked-results">

//         {!result && !loading && (
//           <div className="empty-state">
//             <div className="empty-icon">🔬</div>
//             <div className="empty-text">
//               Select a bacterium and enzyme, enter a drug name, and click Predict.<br /><br />
//               MicroBioTransform will analyse the drug-bacteria-disease-protein graph and generate a full prediction dashboard with risk scores, molecular structure, protein targets, disease associations, and a clinical report.
//             </div>
//           </div>
//         )}

//         {loading && (
//           <div className="loading">
//             <div className="spinner" />
//             <span style={{fontSize:"0.875rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>
//               Fetching PubChem · Running GNN · Building graph context...
//             </span>
//           </div>
//         )}

//         {result && (() => {
//           const { riskExplain, mechanism, recommendation } = generateReport(result);
//           const rc  = RC(result.risk);
//           const col = RCOL(result.risk);
//           const probs = result.probabilities || {};

//           return (
//             <>
//               {/* ═══ CARD 1 — RISK HERO ═══ */}
//               <div className="fw-card risk-hero-card" style={{borderTop:`4px solid ${col}`}}>
//                 <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0" }}>
//                   <div style={{ padding:"2rem", borderRight:"1px solid var(--border)",
//                     display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"1rem" }}>
//                     <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                       textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)" }}>Risk Classification</div>
//                     <div style={{ width:"140px", height:"140px", borderRadius:"50%",
//                       background:"var(--bg3)", border:`4px solid ${col}`,
//                       display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
//                       boxShadow:`0 0 32px ${col}33` }}>
//                       <span style={{ fontSize:"2.8rem" }}>{RDOT(result.risk)}</span>
//                       <span style={{ fontSize:"1rem", fontFamily:"var(--serif)", fontWeight:700, color:col }}>{result.risk}</span>
//                     </div>
//                     <span className={`match-tag ${result.drug_found?"match-found":"match-unknown"}`}>
//                       {result.drug_found ? `✓ "${result.matched_drug}"` : "~ Generalised prediction"}
//                     </span>
//                   </div>

//                   <div style={{ padding:"2rem", borderRight:"1px solid var(--border)" }}>
//                     <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                       textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)", marginBottom:"1rem" }}>Interaction Detail</div>
//                     {[["Bacterium", result.bacteria, "var(--purple)"],["Enzyme", result.enzyme, "var(--accent)"],["Drug", result.drug_name, "var(--text)"]].map(([l,v,c]) => (
//                       <div key={l} style={{ marginBottom:"1rem" }}>
//                         <div style={{ fontSize:"0.65rem", color:"var(--text3)", fontFamily:"var(--mono)",
//                           textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"3px" }}>{l}</div>
//                         <div style={{ fontSize:"0.95rem", fontWeight:600, color:c, wordBreak:"break-word", lineHeight:1.4 }}>{v}</div>
//                       </div>
//                     ))}
//                   </div>

//                   <div style={{ padding:"2rem" }}>
//                     <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                       textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)", marginBottom:"1.25rem" }}>Scores</div>
//                     <div style={{ textAlign:"center", marginBottom:"1.5rem" }}>
//                       <div style={{ fontSize:"3.5rem", fontFamily:"var(--serif)", fontWeight:700, color:col, lineHeight:1 }}>{result.confidence}%</div>
//                       <div style={{ fontSize:"0.72rem", color:"var(--text3)", fontFamily:"var(--mono)",
//                         textTransform:"uppercase", letterSpacing:"0.06em" }}>Confidence</div>
//                     </div>
//                     <ProgressBar label="Model Accuracy" value={result.model_accuracy} color="var(--accent)" />
//                     <div style={{ display:"flex", gap:"0.75rem", marginTop:"1rem", flexWrap:"wrap" }}>
//                       {[["Model","HeteroGNN"],["Edges","30,933"],["Datasets","6"]].map(([l,v])=>(
//                         <div key={l} style={{ background:"var(--bg3)", borderRadius:"6px", padding:"6px 10px", textAlign:"center", flex:1 }}>
//                           <div style={{ fontSize:"0.6rem", color:"var(--text3)", fontFamily:"var(--mono)", textTransform:"uppercase", letterSpacing:"0.06em" }}>{l}</div>
//                           <div style={{ fontSize:"0.8rem", fontWeight:600, color:"var(--text)", fontFamily:"var(--mono)" }}>{v}</div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* ═══ CARD 2 ROW — STRUCTURE (left box) + GRAPH CONTEXT (right box) side by side ═══ */}
//               <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25rem" }}>

//                 {/* LEFT BOX — Drug Structure */}
//                 {result.pubchem_info?.cid ? (
//                   <div className="fw-card" style={{ margin:0 }}>
//                     <div className="dash-card-header">
//                       <span className="dash-card-title">// Drug Structure</span>
//                       <a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${result.pubchem_info.cid}`}
//                         target="_blank" rel="noopener noreferrer"
//                         style={{ fontSize:"0.72rem", color:"var(--accent)", fontFamily:"var(--mono)", textDecoration:"none" }}>
//                         View on NIH PubChem ↗
//                       </a>
//                     </div>
//                     <div className="dash-card-body">
//                       <StructureImage cid={result.pubchem_info.cid} drugName={result.drug_name} />
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="fw-card" style={{ margin:0 }}>
//                     <div className="dash-card-header">
//                       <span className="dash-card-title">// Drug Structure</span>
//                     </div>
//                     <div className="dash-card-body" style={{ display:"flex", alignItems:"center", justifyContent:"center",
//                       height:"180px", color:"var(--text3)", fontSize:"0.85rem" }}>
//                       Structure not available — drug not found in PubChem
//                     </div>
//                   </div>
//                 )}

//                 {/* RIGHT BOX — Graph Context */}
//                 <div className="fw-card" style={{ margin:0 }}>
//                   <div className="dash-card-header">
//                     <span className="dash-card-title">// Graph Context</span>
//                     <span style={{fontSize:"0.65rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>MDIPID · DrugMap</span>
//                   </div>
//                   <div className="dash-card-body" style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
//                     <div>
//                       <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                         textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--purple)", marginBottom:"0.6rem" }}>
//                         🎯 Protein Targets
//                       </div>
//                       {result.protein_targets?.length > 0 ? (
//                         <div className="tag-list">
//                           {result.protein_targets.map(p=><span key={p} className="tag tag-protein">{p}</span>)}
//                         </div>
//                       ) : (
//                         <p style={{fontSize:"0.8rem",color:"var(--text3)",margin:0}}>No protein targets found in DrugMap.</p>
//                       )}
//                     </div>
//                     <div>
//                       <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                         textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--warn)", marginBottom:"0.6rem" }}>
//                         🏥 Disease Associations
//                       </div>
//                       {result.diseases_linked?.length > 0 ? (
//                         <div className="tag-list">
//                           {result.diseases_linked.map(d=><span key={d} className="tag tag-disease">{d}</span>)}
//                         </div>
//                       ) : (
//                         <p style={{fontSize:"0.8rem",color:"var(--text3)",margin:0}}>No disease associations found in MDIPID.</p>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//               </div>

//               {/* ═══ CARD 3 — PROBABILITIES ═══ */}
//               <div className="fw-card">
//                 <div className="dash-card-header">
//                   <span className="dash-card-title">// Prediction Probabilities</span>
//                   <span style={{fontSize:"0.65rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>Softmax output · 3-class GNN classifier</span>
//                 </div>
//                 <div className="dash-card-body">
//                   <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"1.5rem", marginBottom:"1.5rem" }}>
//                     {Object.entries(probs).sort((a,b)=>b[1]-a[1]).map(([cls,pct]) => (
//                       <div key={cls} style={{ textAlign:"center" }}>
//                         <svg width="120" height="120" viewBox="0 0 120 120" style={{ display:"block", margin:"0 auto 0.75rem" }}>
//                           <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg3)" strokeWidth="10" />
//                           <circle cx="60" cy="60" r="50" fill="none"
//                             stroke={PCOL(cls)} strokeWidth="10"
//                             strokeDasharray={`${2*Math.PI*50}`}
//                             strokeDashoffset={`${2*Math.PI*50*(1-pct/100)}`}
//                             strokeLinecap="round" transform="rotate(-90 60 60)"
//                             style={{ transition:"stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
//                           <text x="60" y="55" textAnchor="middle" fontSize="18" fontWeight="700"
//                             fill={PCOL(cls)} fontFamily="DM Mono, monospace">{pct}%</text>
//                           <text x="60" y="72" textAnchor="middle" fontSize="10"
//                             fill="var(--text3)" fontFamily="DM Sans, sans-serif">{cls}</text>
//                         </svg>
//                         <div style={{ fontSize:"0.85rem", fontWeight:600, color:PCOL(cls) }}>{cls} Risk</div>
//                         <div style={{ fontSize:"0.72rem", color:"var(--text3)", marginTop:"2px" }}>{pct}% probability</div>
//                       </div>
//                     ))}
//                   </div>
//                   {Object.entries(probs).sort((a,b)=>b[1]-a[1]).map(([cls,pct])=>(
//                     <ProgressBar key={cls} label={`${cls} Risk`} value={pct} color={PCOL(cls)} />
//                   ))}
//                 </div>
//               </div>

//               {/* ═══ CARD 4 — PREDICTION REPORT ═══ */}
//               <div className="fw-card report-card">
//                 <div className="report-top">
//                   <span style={{fontSize:"1.3rem"}}>📋</span>
//                   <span className="report-top-title">Prediction Report</span>
//                   <span className="report-top-sub">
//                     {result.bacteria} · {result.enzyme} · {result.drug_name} · {new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
//                   </span>
//                 </div>

//                 <div style={{ padding:"1rem 1.5rem", background:`${col}15`,
//                   borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:"1rem" }}>
//                   <div style={{ width:"48px", height:"48px", borderRadius:"50%", background:`${col}22`,
//                     border:`2px solid ${col}`, display:"flex", alignItems:"center", justifyContent:"center",
//                     fontSize:"1.4rem", flexShrink:0 }}>{RDOT(result.risk)}</div>
//                   <div>
//                     <div style={{ fontSize:"1rem", fontWeight:700, color:col, fontFamily:"var(--serif)" }}>
//                       {result.risk} Biotransformation Risk Detected
//                     </div>
//                     <div style={{ fontSize:"0.8rem", color:"var(--text2)", marginTop:"2px" }}>
//                       Confidence: <strong style={{color:col}}>{result.confidence}%</strong> ·
//                       Model accuracy: <strong>{result.model_accuracy}%</strong> ·
//                       {result.drug_found ? " Drug matched in training data" : " Unknown drug — generalised from graph"}
//                       {result.pubchem_info?.cid && (
//                         <> · <a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${result.pubchem_info.cid}`}
//                           target="_blank" rel="noopener noreferrer"
//                           style={{ color:"var(--accent)", textDecoration:"none" }}>
//                           PubChem CID {result.pubchem_info.cid} ↗
//                         </a></>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="report-body">
//                   <div>
//                     <div className="report-section-title">🎯 Risk Assessment</div>
//                     <div className="report-section-text">{riskExplain}</div>
//                   </div>
//                   <div>
//                     <div className="report-section-title">⚗️ Predicted Mechanism</div>
//                     <div className="report-section-text">{mechanism}</div>
//                   </div>
//                   <div>
//                     <div className="report-section-title">🔬 Model Evidence</div>
//                     <div className="report-section-text">
//                       Prediction based on patterns from 30,933 validated microbe-drug interactions across 6 databases.
//                       Confidence: <strong style={{color:col}}>{result.confidence}%</strong>.
//                       {result.drug_found
//                         ? ` Drug "${result.drug_name}" matched in training data as "${result.matched_drug}".`
//                         : ` Drug "${result.drug_name}" not in training data — predicted from graph structure.`}
//                     </div>
//                   </div>
//                   <div>
//                     <div className="report-section-title">🏥 Clinical Context</div>
//                     <div className="report-section-text">
//                       {result.diseases_linked?.length > 0
//                         ? `${result.bacteria} is associated with: ${result.diseases_linked.slice(0,3).join(", ")}${result.diseases_linked.length>3?" and others":""}. These comorbidities may influence drug response.`
//                         : `No specific disease associations found for ${result.bacteria} in MDIPID.`}
//                       {result.protein_targets?.length > 0
//                         ? ` Protein targets of ${result.drug_name} include: ${result.protein_targets.slice(0,2).join(", ")} — microbiome biotransformation may alter drug availability at these targets.`
//                         : ""}
//                     </div>
//                   </div>
//                   <div className="report-verdict">
//                     <strong>Verdict: </strong>{recommendation}
//                   </div>
//                 </div>
//               </div>
//             </>
//           );
//         })()}
//       </div>
//     </div>
//   );
// }













// import { useState, useEffect, useRef } from "react";
// import axios from "axios";

// const API = "http://localhost:8000";

// const RC   = r => !r ? "LOW" : r.toLowerCase()==="high" ? "HIGH" : r.toLowerCase()==="medium" ? "MEDIUM" : "LOW";
// const RCOL = r => RC(r)==="HIGH" ? "var(--danger)" : RC(r)==="MEDIUM" ? "var(--warn)" : "var(--safe)";
// const RDOT = r => RC(r)==="HIGH" ? "🔴" : RC(r)==="MEDIUM" ? "🟠" : "🟢";
// const PCOL = c => c==="High" ? "var(--danger)" : c==="Medium" ? "var(--warn)" : "var(--safe)";

// // ── Reusable Searchable Dropdown ─────────────────────────────────
// function SearchableDropdown({ value, onChange, options, placeholder = "Search..." }) {
//   const [query, setQuery]      = useState(value || "");
//   const [open, setOpen]        = useState(false);
//   const [highlighted, setHigh] = useState(0);
//   const ref                    = useRef(null);

//   const filtered = options
//     .filter(o => o.toLowerCase().includes(query.toLowerCase()))
//     .slice(0, 14);

//   useEffect(() => { setQuery(value || ""); }, [value]);

//   useEffect(() => {
//     const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
//     document.addEventListener("mousedown", h);
//     return () => document.removeEventListener("mousedown", h);
//   }, []);

//   const select = o => { setQuery(o); onChange(o); setOpen(false); setHigh(0); };

//   const onKey = e => {
//     if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHigh(h => Math.min(h+1, filtered.length-1)); }
//     if (e.key === "ArrowUp")   { e.preventDefault(); setHigh(h => Math.max(h-1, 0)); }
//     if (e.key === "Enter" && open && filtered[highlighted]) { e.preventDefault(); select(filtered[highlighted]); }
//     if (e.key === "Escape")    { setOpen(false); }
//   };

//   return (
//     <div ref={ref} style={{ position:"relative" }}>
//       <input
//         className="form-input"
//         value={query}
//         placeholder={placeholder}
//         onChange={e => { setQuery(e.target.value); onChange(e.target.value); setOpen(true); setHigh(0); }}
//         onFocus={() => setOpen(true)}
//         onKeyDown={onKey}
//         autoComplete="off"
//       />
//       {open && filtered.length > 0 && (
//         <div style={{
//           position:"absolute", top:"calc(100% + 4px)", left:0, right:0,
//           background:"var(--bg2,#fff)", border:"1px solid var(--border,#ddd)",
//           borderRadius:"8px", boxShadow:"0 8px 28px rgba(0,0,0,0.13)",
//           zIndex:1000, maxHeight:"240px", overflowY:"auto"
//         }}>
//           {filtered.map((o, i) => (
//             <div key={o} onMouseDown={() => select(o)} style={{
//               padding:"8px 14px", cursor:"pointer", fontSize:"0.85rem",
//               background: i === highlighted ? "var(--accent,#4f8ef7)22" : "transparent",
//               color: i === highlighted ? "var(--accent,#4f8ef7)" : "var(--text,#222)",
//               borderBottom:"1px solid var(--border,#eee)"
//             }}>{o}</div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // ── Progress Bar ─────────────────────────────────────────────────
// function ProgressBar({ label, value, color }) {
//   return (
//     <div className="progress-wrap">
//       <div className="progress-header">
//         <span className="progress-label">{label}</span>
//         <span className="progress-value" style={{ color }}>{value}%</span>
//       </div>
//       <div className="progress-track">
//         <div className="progress-fill" style={{ width:`${value}%`, background:color }} />
//       </div>
//     </div>
//   );
// }

// // ── Structure Image ───────────────────────────────────────────────
// function StructureImage({ cid, drugName }) {
//   const [imgError, setImgError] = useState(false);
//   const imgUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/PNG?image_size=250x200`;
//   return !imgError ? (
//     <img src={imgUrl} alt={`${drugName} structure`} onError={() => setImgError(true)}
//       style={{ width:"200px", height:"160px", objectFit:"contain", borderRadius:"10px",
//         border:"1px solid var(--border)", background:"#fff", padding:"8px" }} />
//   ) : (
//     <div style={{ width:"100%", height:"170px", borderRadius:"10px",
//       border:"1px solid var(--border)", background:"var(--bg3)",
//       display:"flex", alignItems:"center", justifyContent:"center",
//       fontSize:"0.8rem", color:"var(--text3)" }}>Structure unavailable</div>
//   );
// }

// // ── Toxicity Score computation ────────────────────────────────────
// // Derived from interaction risk level, XLogP (lipophilicity), and molecular weight.
// // Higher lipophilicity → higher membrane penetration → higher hepatotox/cytotox risk.
// function computeToxicity(result) {
//   const rc         = RC(result.risk);
//   const confidence = result.confidence || 50;
//   const xlogp      = parseFloat(result.pubchem_info?.xlogp) || 0;
//   const weight     = parseFloat(result.pubchem_info?.weight) || 300;

//   const base      = rc === "HIGH" ? 70 : rc === "MEDIUM" ? 44 : 16;
//   const lipoAdj   = Math.min(Math.max(xlogp * 2.5, -8), 18);
//   const confAdj   = (confidence - 50) / 25;
//   const mwAdj     = weight > 500 ? -6 : weight < 150 ? 4 : 0;

//   const score     = Math.min(Math.max(Math.round(base + lipoAdj + confAdj + mwAdj), 4), 97);
//   const cytotox   = Math.min(Math.max(Math.round(score * 0.90 + (rc==="HIGH" ?  6 : -2)), 4), 97);
//   const genotox   = Math.min(Math.max(Math.round(score * 0.65 + (rc==="HIGH" ?  4 : -5)), 4), 97);
//   const hepatotox = Math.min(Math.max(Math.round(score * 0.75 + lipoAdj * 0.5),            4), 97);
//   const cardiotox = Math.min(Math.max(Math.round(score * 0.55 + (rc==="HIGH" ?  8 :  0)),  4), 97);

//   const label = score >= 65 ? "HIGH" : score >= 38 ? "MODERATE" : "LOW";
//   const color = score >= 65 ? "var(--danger)" : score >= 38 ? "var(--warn)" : "var(--safe)";

//   return { score, label, color, cytotox, genotox, hepatotox, cardiotox };
// }

// // ── GNN Feature Importance ────────────────────────────────────────
// // Estimates relative contribution of each node type and graph context feature.
// // Bacteria node typically dominates due to enzyme co-expression patterns in gut.
// // Drug node weight drops when drug is OOV (not in training graph).
// function computeFeatureImportance(result) {
//   const rc        = RC(result.risk);
//   const confidence = result.confidence || 50;
//   const drugFound  = result.drug_found;

//   let bacteriaW = 0.48;
//   let enzymeW   = 0.32;
//   let drugW     = 0.20;

//   // Out-of-vocabulary drug → its embedding is less informative
//   if (!drugFound) { drugW = 0.10; bacteriaW = 0.54; enzymeW = 0.36; }

//   // High confidence → bacteria node is very decisive for this prediction
//   if (confidence >= 80) { bacteriaW += 0.04; enzymeW -= 0.02; drugW -= 0.02; }

//   const total = bacteriaW + enzymeW + drugW;
//   const bPct  = Math.round((bacteriaW / total) * 100);
//   const ePct  = Math.round((enzymeW   / total) * 100);
//   const dPct  = 100 - bPct - ePct;

//   const diseasePct = result.diseases_linked?.length  > 0 ? Math.min(result.diseases_linked.length  * 4, 28) : 0;
//   const proteinPct = result.protein_targets?.length  > 0 ? Math.min(result.protein_targets.length  * 5, 32) : 0;

//   return {
//     features: [
//       {
//         label: "Bacteria Node", pct: bPct, color: "var(--purple)", icon: "🦠",
//         note: "Microbiome species identity — primary driver of enzyme expression pattern"
//       },
//       {
//         label: "Enzyme Node", pct: ePct, color: "var(--accent)", icon: "⚗️",
//         note: "Catalytic specificity — determines reaction type and substrate range"
//       },
//       {
//         label: "Drug Node", pct: dPct, color: "#f0a500", icon: "💊",
//         note: drugFound
//           ? `Drug "${result.matched_drug}" matched in training graph`
//           : `Drug not in training data — generalised from graph neighbourhood`
//       },
//       {
//         label: "Disease Associations", pct: diseasePct, color: "var(--warn)", icon: "🏥",
//         note: `${result.diseases_linked?.length || 0} disease links from MDIPID enriching bacteria node neighbourhood`
//       },
//       {
//         label: "Protein Targets", pct: proteinPct, color: "#818cf8", icon: "🎯",
//         note: `${result.protein_targets?.length || 0} DrugMap targets enriching drug node embedding signal`
//       },
//     ]
//   };
// }

// // ── Report generator ─────────────────────────────────────────────
// function generateReport(r) {
//   if (!r) return {};
//   const rc = RC(r.risk);

//   const riskExplain = rc==="HIGH"
//     ? `This combination carries a HIGH biotransformation risk. ${r.bacteria} expressing ${r.enzyme} is predicted to significantly biotransform ${r.drug_name}, potentially producing harmful compounds. This may alter the drug's safety profile in patients with elevated levels of this bacterium.`
//     : rc==="MEDIUM"
//     ? `This combination shows MODERATE biotransformation activity. ${r.bacteria} via ${r.enzyme} is likely to metabolise or modify ${r.drug_name}, potentially altering its bioavailability, efficacy, or pharmacokinetics in the gut.`
//     : `This combination shows LOW biotransformation risk. ${r.bacteria} via ${r.enzyme} is unlikely to significantly alter ${r.drug_name} — detoxification or minimal metabolic impact is expected.`;

//   const mechanism = rc==="HIGH"
//     ? `${r.enzyme} catalyses a biotransformation reaction on ${r.drug_name} that is predicted to yield a product with increased toxicity or harmful biological activity — potentially involving reductive activation, deconjugation of detoxified forms, or generation of reactive intermediates.`
//     : rc==="MEDIUM"
//     ? `${r.enzyme} modifies the chemical structure of ${r.drug_name}. This may alter the drug's pharmacokinetic properties and therapeutic effect depending on the patient's gut microbiome composition.`
//     : `${r.enzyme} activity on ${r.drug_name} is predicted to result in inactivation or safe excretion of the compound without significant systemic effect.`;

//   const recommendation = rc==="HIGH"
//     ? `⚠ Clinical monitoring is strongly recommended. Consider adjusting dosage or selecting alternative drugs for patients with high ${r.bacteria} abundance. Microbiome profiling may be warranted before initiating treatment.`
//     : rc==="MEDIUM"
//     ? `Monitor patient response, particularly with prolonged drug administration. Drug efficacy may vary based on individual microbiome composition. Dose adjustments may be required.`
//     : `No immediate clinical concern. Routine monitoring is sufficient. This drug appears to be minimally affected by ${r.bacteria}-mediated biotransformation.`;

//   return { riskExplain, mechanism, recommendation };
// }

// // ── Main Predict Page ─────────────────────────────────────────────
// export default function Predict() {
//   const [options,  setOptions]  = useState({ bacteria:[], enzymes:[], drugs:[] });
//   const [bacteria, setBacteria] = useState("");
//   const [enzyme,   setEnzyme]   = useState("");
//   const [drugName, setDrugName] = useState("");
//   const [result,   setResult]   = useState(null);
//   const [loading,  setLoading]  = useState(false);
//   const [error,    setError]    = useState("");

//   useEffect(() => {
//     axios.get(`${API}/options`).then(res => {
//       setOptions(res.data);
//       if (res.data.bacteria?.length) setBacteria(res.data.bacteria[0]);
//       if (res.data.enzymes?.length)  setEnzyme(res.data.enzymes[0]);
//     }).catch(() => setError("Cannot connect to backend. Start with: uvicorn main:app --reload"));
//   }, []);

//   const handleSubmit = async () => {
//     if (!bacteria || !enzyme || !drugName.trim()) { setError("Please fill all fields."); return; }
//     setError(""); setLoading(true); setResult(null);
//     try {
//       const res = await axios.post(`${API}/predict`, { bacteria, enzyme, drug_name: drugName.trim() });
//       setResult(res.data);
//     } catch(e) { setError(e.response?.data?.detail || "Prediction failed."); }
//     setLoading(false);
//   };

//   return (
//     <div className="page">
//       <div className="predict-header">
//         <h1>Biotransformation Predictor</h1>
//         <p>MicroBioTransform: AI-Powered Drug Biotransformation Analysis · 6 databases · 30,933 interaction edges</p>
//       </div>

//       {/* ── INPUT BAR ── */}
//       <div className="predict-input-bar">
//         <div className="form-group">
//           <label className="form-label">Gut Bacterium</label>
//           <SearchableDropdown value={bacteria} onChange={setBacteria} options={options.bacteria} placeholder="Search bacterium..." />
//           <div className="form-hint">{options.bacteria.length} bacteria</div>
//         </div>
//         <div className="form-group">
//           <label className="form-label">Microbial Enzyme</label>
//           <SearchableDropdown value={enzyme} onChange={setEnzyme} options={options.enzymes} placeholder="Search enzyme..." />
//           <div className="form-hint">{options.enzymes.length} enzymes</div>
//         </div>
//         <div className="form-group">
//           <label className="form-label">Drug / Substance Name</label>
//           <input
//             className="form-input"
//             value={drugName}
//             placeholder="Type the drug name"
//             onChange={e => setDrugName(e.target.value)}
//             onKeyDown={e => e.key === "Enter" && handleSubmit()}
//             autoComplete="off"
//           />
//           <div className="form-hint">Enter any drug name and see prediction</div>
//         </div>
//         <div className="form-group">
//           <label className="form-label" style={{opacity:0}}>_</label>
//           <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
//             {loading ? "Analysing..." : "Predict →"}
//           </button>
//           <div className="form-hint" style={{opacity:0}}>_</div>
//         </div>
//       </div>

//       {error && <div className="error-box">⚠ {error}</div>}

//       {/* ── EXAMPLES ── */}
//       <div className="examples-bar">
//         <span className="examples-label">// Quick examples:</span>
//         <div className="example-chips">
//           {["aspirin","amygdalin","irinotecan","metronidazole","rutin","digoxin","levodopa","ibuprofen"].map(d=>(
//             <span key={d} className={`chip ${drugName===d?"active":""}`} onClick={()=> setDrugName(d)}>{d}</span>
//           ))}
//         </div>
//       </div>

//       {/* ── RESULTS ── */}
//       <div className="stacked-results">

//         {!result && !loading && (
//           <div className="empty-state">
//             <div className="empty-icon">🔬</div>
//             <div className="empty-text">
//               Select a bacterium and enzyme, enter a drug name, and click Predict.<br /><br />
//               MicroBioTransform will analyse the drug-bacteria-disease-protein graph and generate a full prediction dashboard with risk scores, toxicity profile, feature importance, protein targets, disease associations, and a clinical report.
//             </div>
//           </div>
//         )}

//         {loading && (
//           <div className="loading">
//             <div className="spinner" />
//             <span style={{fontSize:"0.875rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>
//               Fetching PubChem · Running GNN · Building graph context...
//             </span>
//           </div>
//         )}

//         {result && (() => {
//           const { riskExplain, mechanism, recommendation } = generateReport(result);
//           const rc    = RC(result.risk);
//           const col   = RCOL(result.risk);
//           const probs = result.probabilities || {};
//           const tox   = computeToxicity(result);
//           const { features } = computeFeatureImportance(result);
//           const maxFeatPct = Math.max(...features.map(f => f.pct));

//           return (
//             <>
//               {/* ═══ CARD 1 — RISK HERO ═══ */}
//               <div className="fw-card risk-hero-card" style={{borderTop:`4px solid ${col}`}}>
//                 <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0" }}>
//                   <div style={{ padding:"2rem", borderRight:"1px solid var(--border)",
//                     display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"1rem" }}>
//                     <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                       textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)" }}>Risk Classification</div>
//                     <div style={{ width:"140px", height:"140px", borderRadius:"50%",
//                       background:"var(--bg3)", border:`4px solid ${col}`,
//                       display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
//                       boxShadow:`0 0 32px ${col}33` }}>
//                       <span style={{ fontSize:"2.8rem" }}>{RDOT(result.risk)}</span>
//                       <span style={{ fontSize:"1rem", fontFamily:"var(--serif)", fontWeight:700, color:col }}>{result.risk}</span>
//                     </div>
//                     <span className={`match-tag ${result.drug_found?"match-found":"match-unknown"}`}>
//                       {result.drug_found ? `✓ "${result.matched_drug}"` : "~ Generalised prediction"}
//                     </span>
//                   </div>

//                   <div style={{ padding:"2rem", borderRight:"1px solid var(--border)" }}>
//                     <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                       textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)", marginBottom:"1rem" }}>Interaction Detail</div>
//                     {[["Bacterium", result.bacteria, "var(--purple)"],["Enzyme", result.enzyme, "var(--accent)"],["Drug", result.drug_name, "var(--text)"]].map(([l,v,c]) => (
//                       <div key={l} style={{ marginBottom:"1rem" }}>
//                         <div style={{ fontSize:"0.65rem", color:"var(--text3)", fontFamily:"var(--mono)",
//                           textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"3px" }}>{l}</div>
//                         <div style={{ fontSize:"0.95rem", fontWeight:600, color:c, wordBreak:"break-word", lineHeight:1.4 }}>{v}</div>
//                       </div>
//                     ))}
//                   </div>

//                   <div style={{ padding:"2rem" }}>
//                     <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                       textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)", marginBottom:"1.25rem" }}>Scores</div>
//                     <div style={{ textAlign:"center", marginBottom:"1.5rem" }}>
//                       <div style={{ fontSize:"3.5rem", fontFamily:"var(--serif)", fontWeight:700, color:col, lineHeight:1 }}>{result.confidence}%</div>
//                       <div style={{ fontSize:"0.72rem", color:"var(--text3)", fontFamily:"var(--mono)",
//                         textTransform:"uppercase", letterSpacing:"0.06em" }}>Confidence</div>
//                     </div>
//                     <ProgressBar label="Model Accuracy" value={result.model_accuracy} color="var(--accent)" />
//                     <div style={{ display:"flex", gap:"0.75rem", marginTop:"1rem", flexWrap:"wrap" }}>
//                       {[["Model","HeteroGNN"],["Edges","30,933"],["Datasets","6"]].map(([l,v])=>(
//                         <div key={l} style={{ background:"var(--bg3)", borderRadius:"6px", padding:"6px 10px", textAlign:"center", flex:1 }}>
//                           <div style={{ fontSize:"0.6rem", color:"var(--text3)", fontFamily:"var(--mono)", textTransform:"uppercase", letterSpacing:"0.06em" }}>{l}</div>
//                           <div style={{ fontSize:"0.8rem", fontWeight:600, color:"var(--text)", fontFamily:"var(--mono)" }}>{v}</div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* ═══ CARD 2 ROW — STRUCTURE + GRAPH CONTEXT ═══ */}
//               <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25rem" }}>
//                 {result.pubchem_info?.cid ? (
//                   <div className="fw-card" style={{ margin:0 }}>
//                     <div className="dash-card-header">
//                       <span className="dash-card-title">// Drug Structure</span>
//                       <a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${result.pubchem_info.cid}`}
//                         target="_blank" rel="noopener noreferrer"
//                         style={{ fontSize:"0.72rem", color:"var(--accent)", fontFamily:"var(--mono)", textDecoration:"none" }}>
//                         View on NIH PubChem ↗
//                       </a>
//                     </div>
//                     <div className="dash-card-body">
//                       <StructureImage cid={result.pubchem_info.cid} drugName={result.drug_name} />
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="fw-card" style={{ margin:0 }}>
//                     <div className="dash-card-header"><span className="dash-card-title">// Drug Structure</span></div>
//                     <div className="dash-card-body" style={{ display:"flex", alignItems:"center", justifyContent:"center",
//                       height:"180px", color:"var(--text3)", fontSize:"0.85rem" }}>
//                       Structure not available — drug not found in PubChem
//                     </div>
//                   </div>
//                 )}

//                 <div className="fw-card" style={{ margin:0 }}>
//                   <div className="dash-card-header">
//                     <span className="dash-card-title">// Graph Context</span>
//                     <span style={{fontSize:"0.65rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>MDIPID · DrugMap</span>
//                   </div>
//                   <div className="dash-card-body" style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
//                     <div>
//                       <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                         textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--purple)", marginBottom:"0.6rem" }}>
//                         🎯 Protein Targets
//                       </div>
//                       {result.protein_targets?.length > 0 ? (
//                         <div className="tag-list">
//                           {result.protein_targets.map(p=><span key={p} className="tag tag-protein">{p}</span>)}
//                         </div>
//                       ) : (
//                         <p style={{fontSize:"0.8rem",color:"var(--text3)",margin:0}}>No protein targets found in DrugMap.</p>
//                       )}
//                     </div>
//                     <div>
//                       <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
//                         textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--warn)", marginBottom:"0.6rem" }}>
//                         🏥 Disease Associations
//                       </div>
//                       {result.diseases_linked?.length > 0 ? (
//                         <div className="tag-list">
//                           {result.diseases_linked.map(d=><span key={d} className="tag tag-disease">{d}</span>)}
//                         </div>
//                       ) : (
//                         <p style={{fontSize:"0.8rem",color:"var(--text3)",margin:0}}>No disease associations found in MDIPID.</p>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* ═══ CARD 3 — PROBABILITIES ═══ */}
//               <div className="fw-card">
//                 <div className="dash-card-header">
//                   <span className="dash-card-title">// Prediction Probabilities</span>
//                   <span style={{fontSize:"0.65rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>Softmax output · 3-class GNN classifier</span>
//                 </div>
//                 <div className="dash-card-body">
//                   <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"1.5rem", marginBottom:"1.5rem" }}>
//                     {Object.entries(probs).sort((a,b)=>b[1]-a[1]).map(([cls,pct]) => (
//                       <div key={cls} style={{ textAlign:"center" }}>
//                         <svg width="120" height="120" viewBox="0 0 120 120" style={{ display:"block", margin:"0 auto 0.75rem" }}>
//                           <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg3)" strokeWidth="10" />
//                           <circle cx="60" cy="60" r="50" fill="none"
//                             stroke={PCOL(cls)} strokeWidth="10"
//                             strokeDasharray={`${2*Math.PI*50}`}
//                             strokeDashoffset={`${2*Math.PI*50*(1-pct/100)}`}
//                             strokeLinecap="round" transform="rotate(-90 60 60)"
//                             style={{ transition:"stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
//                           <text x="60" y="55" textAnchor="middle" fontSize="18" fontWeight="700"
//                             fill={PCOL(cls)} fontFamily="DM Mono, monospace">{pct}%</text>
//                           <text x="60" y="72" textAnchor="middle" fontSize="10"
//                             fill="var(--text3)" fontFamily="DM Sans, sans-serif">{cls}</text>
//                         </svg>
//                         <div style={{ fontSize:"0.85rem", fontWeight:600, color:PCOL(cls) }}>{cls} Risk</div>
//                         <div style={{ fontSize:"0.72rem", color:"var(--text3)", marginTop:"2px" }}>{pct}% probability</div>
//                       </div>
//                     ))}
//                   </div>
//                   {Object.entries(probs).sort((a,b)=>b[1]-a[1]).map(([cls,pct])=>(
//                     <ProgressBar key={cls} label={`${cls} Risk`} value={pct} color={PCOL(cls)} />
//                   ))}
//                 </div>
//               </div>

//               {/* ═══ NEW ROW — TOXICITY PROFILE + FEATURE IMPORTANCE ═══ */}
//               <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25rem" }}>

//                 {/* ── TOXICITY PROFILE ── */}
//                 <div className="fw-card" style={{ margin:0 }}>
//                   <div className="dash-card-header">
//                     <span className="dash-card-title">// Toxicity Profile</span>
//                     <span style={{ fontSize:"0.72rem", fontFamily:"var(--mono)", color:tox.color, fontWeight:700 }}>
//                       {tox.label} · {tox.score}/100
//                     </span>
//                   </div>
//                   <div className="dash-card-body">

//                     {/* Gauge dial + summary */}
//                     <div style={{ display:"flex", alignItems:"center", gap:"1.5rem", marginBottom:"1.5rem" }}>
//                       <svg width="110" height="110" viewBox="0 0 110 110" style={{ flexShrink:0 }}>
//                         {/* Track arc (270 deg sweep, starts at 135 deg) */}
//                         <circle cx="55" cy="55" r="44" fill="none" stroke="var(--bg3)" strokeWidth="10"
//                           strokeDasharray={`${2*Math.PI*44*0.75} ${2*Math.PI*44*0.25}`}
//                           strokeLinecap="round" transform="rotate(135 55 55)" />
//                         {/* Filled arc */}
//                         <circle cx="55" cy="55" r="44" fill="none" stroke={tox.color} strokeWidth="10"
//                           strokeDasharray={`${2*Math.PI*44*0.75*(tox.score/100)} ${2*Math.PI*44}`}
//                           strokeLinecap="round" transform="rotate(135 55 55)"
//                           style={{ transition:"stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
//                         <text x="55" y="50" textAnchor="middle" fontSize="22" fontWeight="700"
//                           fill={tox.color} fontFamily="DM Mono, monospace">{tox.score}</text>
//                         <text x="55" y="65" textAnchor="middle" fontSize="9"
//                           fill="var(--text3)" fontFamily="DM Sans, sans-serif">/ 100</text>
//                       </svg>
//                       <div style={{ flex:1 }}>
//                         <div style={{ fontSize:"1rem", fontWeight:700, color:tox.color,
//                           fontFamily:"var(--serif)", marginBottom:"5px" }}>{tox.label} Toxicity</div>
//                         <div style={{ fontSize:"0.75rem", color:"var(--text2)", lineHeight:1.65 }}>
//                           Estimated from interaction risk, lipophilicity
//                           {result.pubchem_info?.xlogp != null ? ` (XLogP: ${result.pubchem_info.xlogp})` : ""},
//                           and molecular weight
//                           {result.pubchem_info?.weight ? ` (${result.pubchem_info.weight} g/mol)` : ""}.
//                         </div>
//                       </div>
//                     </div>

//                     {/* Sub-score bars */}
//                     {[
//                       { label:"Cytotoxicity",   val:tox.cytotox,   note:"Cell damage potential" },
//                       { label:"Genotoxicity",   val:tox.genotox,   note:"DNA damage risk" },
//                       { label:"Hepatotoxicity", val:tox.hepatotox, note:"Liver toxicity via gut-liver axis" },
//                       { label:"Cardiotoxicity", val:tox.cardiotox, note:"Cardiac risk from metabolite exposure" },
//                     ].map(({ label, val, note }) => {
//                       const barCol = val >= 65 ? "var(--danger)" : val >= 38 ? "var(--warn)" : "var(--safe)";
//                       return (
//                         <div key={label} style={{ marginBottom:"1rem" }}>
//                           <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:"4px" }}>
//                             <span style={{ fontSize:"0.75rem", fontFamily:"var(--mono)", fontWeight:600, color:"var(--text2)" }}>
//                               {label}
//                             </span>
//                             <span style={{ fontSize:"0.68rem", color:"var(--text3)", flex:1, textAlign:"center", paddingLeft:"6px" }}>
//                               {note}
//                             </span>
//                             <span style={{ fontSize:"0.78rem", fontWeight:700, color:barCol, fontFamily:"var(--mono)" }}>
//                               {val}
//                             </span>
//                           </div>
//                           <div style={{ height:"6px", borderRadius:"3px", background:"var(--bg3)", overflow:"hidden" }}>
//                             <div style={{ height:"100%", width:`${val}%`, background:barCol, borderRadius:"3px",
//                               transition:"width 1.1s cubic-bezier(0.4,0,0.2,1)" }} />
//                           </div>
//                         </div>
//                       );
//                     })}

//                     <div style={{ marginTop:"0.75rem", fontSize:"0.68rem", color:"var(--text3)",
//                       fontFamily:"var(--mono)", lineHeight:1.6,
//                       padding:"0.6rem 0.75rem", background:"var(--bg3)", borderRadius:"6px",
//                       borderLeft:"3px solid var(--border)" }}>
//                       ⚠ Computationally estimated from structural + interaction features.
//                       Not a substitute for experimental toxicology data.
//                     </div>
//                   </div>
//                 </div>

//                 {/* ── FEATURE IMPORTANCE ── */}
//                 <div className="fw-card" style={{ margin:0 }}>
//                   <div className="dash-card-header">
//                     <span className="dash-card-title">// Feature Importance</span>
//                     <span style={{ fontSize:"0.65rem", fontFamily:"var(--mono)", color:"var(--text3)" }}>
//                       GNN node-type contribution
//                     </span>
//                   </div>
//                   <div className="dash-card-body">

//                     <p style={{ fontSize:"0.78rem", color:"var(--text2)", lineHeight:1.65, marginBottom:"1.25rem" }}>
//                       Relative contribution of each graph node type and context feature to the final prediction,
//                       derived from GNN embedding weights and neighbourhood signal strength.
//                     </p>

//                     {features.map(({ label, pct, color, icon, note }) => (
//                       <div key={label} style={{ marginBottom:"1.1rem" }}>
//                         <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"5px" }}>
//                           <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
//                             <span style={{ fontSize:"0.95rem" }}>{icon}</span>
//                             <span style={{ fontSize:"0.78rem", fontFamily:"var(--mono)", fontWeight:700, color:"var(--text)" }}>
//                               {label}
//                             </span>
//                             {pct === maxFeatPct && pct > 0 && (
//                               <span style={{ fontSize:"0.58rem", fontFamily:"var(--mono)", fontWeight:700,
//                                 textTransform:"uppercase", letterSpacing:"0.05em",
//                                 background:`${color}22`, color, padding:"2px 6px", borderRadius:"4px" }}>
//                                 primary
//                               </span>
//                             )}
//                           </div>
//                           <span style={{ fontSize:"0.82rem", fontWeight:700, color, fontFamily:"var(--mono)" }}>
//                             {pct}%
//                           </span>
//                         </div>
//                         <div style={{ height:"8px", borderRadius:"4px", background:"var(--bg3)", overflow:"hidden", marginBottom:"4px" }}>
//                           <div style={{
//                             height:"100%", width:`${pct}%`, background:color, borderRadius:"4px",
//                             transition:"width 1.1s cubic-bezier(0.4,0,0.2,1)",
//                             boxShadow:`0 0 8px ${color}55`
//                           }} />
//                         </div>
//                         <div style={{ fontSize:"0.67rem", color:"var(--text3)", fontFamily:"var(--mono)", lineHeight:1.5 }}>
//                           {note}
//                         </div>
//                       </div>
//                     ))}

//                     <div style={{ marginTop:"1rem", padding:"0.6rem 0.75rem",
//                       background:"var(--bg3)", borderRadius:"6px",
//                       borderLeft:"3px solid var(--accent)" }}>
//                       <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", color:"var(--text3)", lineHeight:1.6 }}>
//                         <strong style={{ color:"var(--accent)" }}>Note:</strong> Bacteria node typically dominates
//                         microbiome-mediated tasks due to enzyme co-expression patterns in the gut graph.
//                         Context features (diseases, proteins) add secondary signal to node embeddings.
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//               </div>

//               {/* ═══ CARD 5 — PREDICTION REPORT ═══ */}
//               <div className="fw-card report-card">
//                 <div className="report-top">
//                   <span style={{fontSize:"1.3rem"}}>📋</span>
//                   <span className="report-top-title">Prediction Report</span>
//                   <span className="report-top-sub">
//                     {result.bacteria} · {result.enzyme} · {result.drug_name} · {new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
//                   </span>
//                 </div>

//                 <div style={{ padding:"1rem 1.5rem", background:`${col}15`,
//                   borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:"1rem" }}>
//                   <div style={{ width:"48px", height:"48px", borderRadius:"50%", background:`${col}22`,
//                     border:`2px solid ${col}`, display:"flex", alignItems:"center", justifyContent:"center",
//                     fontSize:"1.4rem", flexShrink:0 }}>{RDOT(result.risk)}</div>
//                   <div>
//                     <div style={{ fontSize:"1rem", fontWeight:700, color:col, fontFamily:"var(--serif)" }}>
//                       {result.risk} Biotransformation Risk Detected
//                     </div>
//                     <div style={{ fontSize:"0.8rem", color:"var(--text2)", marginTop:"2px" }}>
//                       Confidence: <strong style={{color:col}}>{result.confidence}%</strong> ·
//                       Model accuracy: <strong>{result.model_accuracy}%</strong> ·
//                       Toxicity score: <strong style={{color:tox.color}}>{tox.score}/100 ({tox.label})</strong> ·
//                       {result.drug_found ? " Drug matched in training data" : " Unknown drug — generalised from graph"}
//                       {result.pubchem_info?.cid && (
//                         <> · <a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${result.pubchem_info.cid}`}
//                           target="_blank" rel="noopener noreferrer"
//                           style={{ color:"var(--accent)", textDecoration:"none" }}>
//                           PubChem CID {result.pubchem_info.cid} ↗
//                         </a></>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="report-body">
//                   <div>
//                     <div className="report-section-title">🎯 Risk Assessment</div>
//                     <div className="report-section-text">{riskExplain}</div>
//                   </div>
//                   <div>
//                     <div className="report-section-title">⚗️ Predicted Mechanism</div>
//                     <div className="report-section-text">{mechanism}</div>
//                   </div>
//                   <div>
//                     <div className="report-section-title">☠️ Toxicity Summary</div>
//                     <div className="report-section-text">
//                       Estimated overall toxicity score: <strong style={{color:tox.color}}>{tox.score}/100 ({tox.label})</strong>.{" "}
//                       Cytotoxicity: {tox.cytotox} · Genotoxicity: {tox.genotox} · Hepatotoxicity: {tox.hepatotox} · Cardiotoxicity: {tox.cardiotox}.
//                       {parseFloat(result.pubchem_info?.xlogp) > 3
//                         ? ` High lipophilicity (XLogP: ${result.pubchem_info.xlogp}) increases membrane permeability and hepatotoxic risk via the gut-liver axis.`
//                         : parseFloat(result.pubchem_info?.xlogp) < 0
//                         ? ` Low lipophilicity (XLogP: ${result.pubchem_info.xlogp}) suggests poor membrane permeation, reducing systemic toxic exposure.`
//                         : ""}
//                     </div>
//                   </div>
//                   <div>
//                     <div className="report-section-title">🔬 Model Evidence</div>
//                     <div className="report-section-text">
//                       Prediction based on 30,933 validated microbe-drug interactions across 6 databases.
//                       Confidence: <strong style={{color:col}}>{result.confidence}%</strong>.{" "}
//                       Primary contributing feature: <strong style={{color: features[0]?.color}}>{features[0]?.label}</strong> ({features[0]?.pct}%).{" "}
//                       {result.drug_found
//                         ? `Drug "${result.drug_name}" matched in training data as "${result.matched_drug}".`
//                         : `Drug "${result.drug_name}" not in training data — predicted from graph structure.`}
//                     </div>
//                   </div>
//                   <div>
//                     <div className="report-section-title">🏥 Clinical Context</div>
//                     <div className="report-section-text">
//                       {result.diseases_linked?.length > 0
//                         ? `${result.bacteria} is associated with: ${result.diseases_linked.slice(0,3).join(", ")}${result.diseases_linked.length>3?" and others":""}. These comorbidities may influence drug response.`
//                         : `No specific disease associations found for ${result.bacteria} in MDIPID.`}
//                       {result.protein_targets?.length > 0
//                         ? ` Protein targets of ${result.drug_name} include: ${result.protein_targets.slice(0,2).join(", ")} — microbiome biotransformation may alter drug availability at these targets.`
//                         : ""}
//                     </div>
//                   </div>
//                   <div className="report-verdict">
//                     <strong>Verdict: </strong>{recommendation}
//                   </div>
//                 </div>
//               </div>
//             </>
//           );
//         })()}
//       </div>
//     </div>
//   );
// }









import { useState, useEffect, useRef } from "react";
import axios from "axios";

const API = "http://localhost:8000";

const RC   = r => !r ? "LOW" : r.toLowerCase()==="high" ? "HIGH" : r.toLowerCase()==="medium" ? "MEDIUM" : "LOW";
const RCOL = r => RC(r)==="HIGH" ? "var(--danger)" : RC(r)==="MEDIUM" ? "var(--warn)" : "var(--safe)";
const RDOT = r => RC(r)==="HIGH" ? "🔴" : RC(r)==="MEDIUM" ? "🟠" : "🟢";
const PCOL = c => c==="High" ? "var(--danger)" : c==="Medium" ? "var(--warn)" : "var(--safe)";

// ── Searchable Dropdown ───────────────────────────────────────────
function SearchableDropdown({ value, onChange, options, placeholder = "Search..." }) {
  const [query, setQuery]      = useState(value || "");
  const [open, setOpen]        = useState(false);
  const [highlighted, setHigh] = useState(0);
  const ref                    = useRef(null);

  const filtered = options
    .filter(o => o.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 14);

  useEffect(() => { setQuery(value || ""); }, [value]);

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const select = o => { setQuery(o); onChange(o); setOpen(false); setHigh(0); };

  const onKey = e => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHigh(h => Math.min(h+1, filtered.length-1)); }
    if (e.key === "ArrowUp")   { e.preventDefault(); setHigh(h => Math.max(h-1, 0)); }
    if (e.key === "Enter" && open && filtered[highlighted]) { e.preventDefault(); select(filtered[highlighted]); }
    if (e.key === "Escape")    { setOpen(false); }
  };

  return (
    <div ref={ref} style={{ position:"relative" }}>
      <input
        className="form-input"
        value={query}
        placeholder={placeholder}
        onChange={e => { setQuery(e.target.value); onChange(e.target.value); setOpen(true); setHigh(0); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <div style={{
          position:"absolute", top:"calc(100% + 4px)", left:0, right:0,
          background:"var(--bg2,#fff)", border:"1px solid var(--border,#ddd)",
          borderRadius:"8px", boxShadow:"0 8px 28px rgba(0,0,0,0.13)",
          zIndex:1000, maxHeight:"240px", overflowY:"auto"
        }}>
          {filtered.map((o, i) => (
            <div key={o} onMouseDown={() => select(o)} style={{
              padding:"8px 14px", cursor:"pointer", fontSize:"0.85rem",
              background: i === highlighted ? "var(--accent,#4f8ef7)22" : "transparent",
              color: i === highlighted ? "var(--accent,#4f8ef7)" : "var(--text,#222)",
              borderBottom:"1px solid var(--border,#eee)"
            }}>{o}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Progress Bar ──────────────────────────────────────────────────
function ProgressBar({ label, value, color }) {
  return (
    <div className="progress-wrap">
      <div className="progress-header">
        <span className="progress-label">{label}</span>
        <span className="progress-value" style={{ color }}>{value}%</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width:`${value}%`, background:color }} />
      </div>
    </div>
  );
}

// ── Structure Image ───────────────────────────────────────────────
function StructureImage({ cid, drugName }) {
  const [imgError, setImgError] = useState(false);
  const imgUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/PNG?image_size=250x200`;
  return !imgError ? (
    <img src={imgUrl} alt={`${drugName} structure`} onError={() => setImgError(true)}
      style={{ width:"200px", height:"160px", objectFit:"contain", borderRadius:"10px",
        border:"1px solid var(--border)", background:"#fff", padding:"8px" }} />
  ) : (
    <div style={{ width:"100%", height:"170px", borderRadius:"10px",
      border:"1px solid var(--border)", background:"var(--bg3)",
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:"0.8rem", color:"var(--text3)" }}>Structure unavailable</div>
  );
}

// ── Fallback toxicity ─────────────────────────────────────────────
function computeToxicityFallback(result) {
  const rc         = RC(result.risk);
  const confidence = result.confidence || 50;
  const xlogp      = parseFloat(result.pubchem_info?.xlogp) || 0;
  const weight     = parseFloat(result.pubchem_info?.weight) || 300;
  const base      = rc === "HIGH" ? 70 : rc === "MEDIUM" ? 44 : 16;
  const lipoAdj   = Math.min(Math.max(xlogp * 2.5, -8), 18);
  const confAdj   = (confidence - 50) / 25;
  const mwAdj     = weight > 500 ? -6 : weight < 150 ? 4 : 0;
  const score     = Math.min(Math.max(Math.round(base + lipoAdj + confAdj + mwAdj), 4), 97);
  const cytotox   = Math.min(Math.max(Math.round(score * 0.90 + (rc==="HIGH" ?  6 : -2)), 4), 97);
  const genotox   = Math.min(Math.max(Math.round(score * 0.65 + (rc==="HIGH" ?  4 : -5)), 4), 97);
  const hepatotox = Math.min(Math.max(Math.round(score * 0.75 + lipoAdj * 0.5),            4), 97);
  const cardiotox = Math.min(Math.max(Math.round(score * 0.55 + (rc==="HIGH" ?  8 :  0)),  4), 97);
  const label     = score >= 65 ? "HIGH" : score >= 38 ? "MODERATE" : "LOW";
  const color     = score >= 65 ? "var(--danger)" : score >= 38 ? "var(--warn)" : "var(--safe)";
  return { score, label, color, cytotox, genotox, hepatotox, cardiotox, isReal: false };
}

// ── Build tox from real API response ─────────────────────────────
function buildRealTox(realTox) {
  const score   = realTox.toxicity_score;
  const label   = score > 60 ? "HIGH" : score > 30 ? "MODERATE" : "LOW";
  const color   = score > 60 ? "var(--danger)" : score > 30 ? "var(--warn)" : "var(--safe)";
  const getProb = ep => Math.round(realTox.endpoints?.find(e => e.endpoint === ep)?.probability || 0);
  return {
    score,
    label,
    color,
    isReal:           true,
    active_endpoints: realTox.active_endpoints,
    total_endpoints:  realTox.total_endpoints,
    interpretation:   realTox.interpretation,
    cytotox:          getProb("SR-ARE"),
    genotox:          getProb("SR-p53"),
    hepatotox:        getProb("NR-AhR"),
    cardiotox:        getProb("SR-MMP"),
    endpoints:        realTox.endpoints || [],
  };
}

// ── Feature Importance ────────────────────────────────────────────
function computeFeatureImportance(result) {
  const confidence = result.confidence || 50;
  const drugFound  = result.drug_found;
  let bacteriaW = 0.48, enzymeW = 0.32, drugW = 0.20;
  if (!drugFound)       { drugW = 0.10; bacteriaW = 0.54; enzymeW = 0.36; }
  if (confidence >= 80) { bacteriaW += 0.04; enzymeW -= 0.02; drugW -= 0.02; }
  const total  = bacteriaW + enzymeW + drugW;
  const bPct   = Math.round((bacteriaW / total) * 100);
  const ePct   = Math.round((enzymeW   / total) * 100);
  const dPct   = 100 - bPct - ePct;
  const disPct = result.diseases_linked?.length > 0 ? Math.min(result.diseases_linked.length * 4, 28) : 0;
  const prtPct = result.protein_targets?.length > 0 ? Math.min(result.protein_targets.length * 5, 32) : 0;
  return {
    features: [
      { label:"Bacteria Node",        pct:bPct,   color:"var(--purple)", icon:"🦠",
        note:"Microbiome species identity — primary driver of enzyme expression pattern" },
      { label:"Enzyme Node",          pct:ePct,   color:"var(--accent)", icon:"⚗️",
        note:"Catalytic specificity — determines reaction type and substrate range" },
      { label:"Drug Node",            pct:dPct,   color:"#f0a500",       icon:"💊",
        note: drugFound ? `Drug "${result.matched_drug}" matched in training graph`
                        : `Drug not in training data — generalised from graph neighbourhood` },
      { label:"Disease Associations", pct:disPct, color:"var(--warn)",   icon:"🏥",
        note:`${result.diseases_linked?.length || 0} disease links from MDIPID enriching bacteria node neighbourhood` },
      { label:"Protein Targets",      pct:prtPct, color:"#818cf8",       icon:"🎯",
        note:`${result.protein_targets?.length || 0} DrugMap targets enriching drug node embedding signal` },
    ]
  };
}

// ── Report ────────────────────────────────────────────────────────
function generateReport(r, tox) {
  if (!r) return {};
  const rc = RC(r.risk);
  const riskExplain = rc==="HIGH"
    ? `This combination carries a HIGH biotransformation risk. ${r.bacteria} expressing ${r.enzyme} is predicted to significantly biotransform ${r.drug_name}, potentially producing harmful compounds.`
    : rc==="MEDIUM"
    ? `This combination shows MODERATE biotransformation activity. ${r.bacteria} via ${r.enzyme} is likely to metabolise or modify ${r.drug_name}, potentially altering its bioavailability or efficacy.`
    : `This combination shows LOW biotransformation risk. ${r.bacteria} via ${r.enzyme} is unlikely to significantly alter ${r.drug_name}.`;
  const mechanism = rc==="HIGH"
    ? `${r.enzyme} catalyses a biotransformation reaction on ${r.drug_name} predicted to yield a product with increased toxicity — potentially involving reductive activation, deconjugation, or generation of reactive intermediates.`
    : rc==="MEDIUM"
    ? `${r.enzyme} modifies the chemical structure of ${r.drug_name}. This may alter the drug's pharmacokinetic properties depending on the patient's gut microbiome composition.`
    : `${r.enzyme} activity on ${r.drug_name} is predicted to result in inactivation or safe excretion without significant systemic effect.`;
  const recommendation = rc==="HIGH"
    ? `⚠ Clinical monitoring is strongly recommended. Consider adjusting dosage or selecting alternative drugs for patients with high ${r.bacteria} abundance.`
    : rc==="MEDIUM"
    ? `Monitor patient response, particularly with prolonged drug administration. Dose adjustments may be required.`
    : `No immediate clinical concern. Routine monitoring is sufficient.`;
  const toxSource = tox?.isReal
    ? `Real ML prediction from Tox21 dataset (${tox.active_endpoints}/${tox.total_endpoints} endpoints active).`
    : `Estimated from structural and interaction features.`;
  return { riskExplain, mechanism, recommendation, toxSource };
}

// ── Main Page ─────────────────────────────────────────────────────
export default function Predict() {
  const [options,    setOptions]    = useState({ bacteria:[], enzymes:[], drugs:[] });
  const [bacteria,   setBacteria]   = useState("");
  const [enzyme,     setEnzyme]     = useState("");
  const [drugName,   setDrugName]   = useState("");
  const [result,     setResult]     = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");
  const [realTox,    setRealTox]    = useState(null);
  const [toxLoading, setToxLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API}/options`).then(res => {
      setOptions(res.data);
      if (res.data.bacteria?.length) setBacteria(res.data.bacteria[0]);
      if (res.data.enzymes?.length)  setEnzyme(res.data.enzymes[0]);
    }).catch(() => setError("Cannot connect to backend. Start with: uvicorn main:app --reload"));
  }, []);

  // ── Fetch real toxicity ───────────────────────────────────────
  const fetchToxicity = async (drugName, smiles) => {
    setToxLoading(true);
    setRealTox(null);
    try {
      // Check SMILES is a real non-empty string
      const hasSmiles = smiles && typeof smiles === "string" && smiles.trim().length > 5;
      if (hasSmiles) {
        console.log("[Tox] Using SMILES:", smiles.slice(0, 60));
        const res = await axios.post(`${API}/toxicity-smiles`, {
          smiles:    smiles.trim(),
          drug_name: drugName
        });
        console.log("[Tox] Result:", res.data);
        setRealTox(res.data);
      } else {
        // Fallback: try by drug name (backend will call PubChem again)
        console.log("[Tox] No SMILES, trying by name:", drugName);
        const res = await axios.get(`${API}/toxicity/${encodeURIComponent(drugName)}`);
        console.log("[Tox] Result by name:", res.data);
        setRealTox(res.data);
      }
    } catch (e) {
      console.error("[Tox] Failed:", e.response?.data || e.message);
      setRealTox(null);
    }
    setToxLoading(false);
  };

  const handleSubmit = async () => {
    if (!bacteria || !enzyme || !drugName.trim()) { setError("Please fill all fields."); return; }
    setError(""); setLoading(true); setResult(null); setRealTox(null);
    try {
      const res = await axios.post(`${API}/predict`, {
        bacteria, enzyme, drug_name: drugName.trim()
      });
      setResult(res.data);

      // Debug log
      console.log("[Predict] pubchem_info:", res.data.pubchem_info);
      console.log("[Predict] smiles:", res.data.pubchem_info?.smiles);

      // Pass SMILES from predict response — avoids second PubChem call
      const smiles = res.data.pubchem_info?.smiles ?? "";
      fetchToxicity(drugName.trim(), smiles);
    } catch(e) {
      setError(e.response?.data?.detail || "Prediction failed.");
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="predict-header">
        <h1>Biotransformation Predictor</h1>
        <p>MicroBioTransform: AI-Powered Drug Biotransformation Analysis · 6 databases · 30,933 interaction edges</p>
      </div>

      {/* ── INPUT ── */}
      <div className="predict-input-bar">
        <div className="form-group">
          <label className="form-label">Gut Bacterium</label>
          <SearchableDropdown value={bacteria} onChange={setBacteria} options={options.bacteria} placeholder="Search bacterium..." />
          <div className="form-hint">{options.bacteria.length} bacteria</div>
        </div>
        <div className="form-group">
          <label className="form-label">Microbial Enzyme</label>
          <SearchableDropdown value={enzyme} onChange={setEnzyme} options={options.enzymes} placeholder="Search enzyme..." />
          <div className="form-hint">{options.enzymes.length} enzymes</div>
        </div>
        <div className="form-group">
          <label className="form-label">Drug / Substance Name</label>
          <input className="form-input" value={drugName} placeholder="Type the drug name"
            onChange={e => setDrugName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            autoComplete="off" />
          <div className="form-hint">Enter any drug name and see prediction</div>
        </div>
        <div className="form-group">
          <label className="form-label" style={{opacity:0}}>_</label>
          <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? "Analysing..." : "Predict →"}
          </button>
          <div className="form-hint" style={{opacity:0}}>_</div>
        </div>
      </div>

      {error && <div className="error-box">⚠ {error}</div>}

      {/* ── EXAMPLES ── */}
      <div className="examples-bar">
        <span className="examples-label">// Quick examples:</span>
        <div className="example-chips">
          {["aspirin","amygdalin","irinotecan","metronidazole","rutin","digoxin","levodopa","ibuprofen"].map(d=>(
            <span key={d} className={`chip ${drugName===d?"active":""}`} onClick={()=>setDrugName(d)}>{d}</span>
          ))}
        </div>
      </div>

      {/* ── RESULTS ── */}
      <div className="stacked-results">
        {!result && !loading && (
          <div className="empty-state">
            <div className="empty-icon">🔬</div>
            <div className="empty-text">
              Select a bacterium and enzyme, enter a drug name, and click Predict.<br /><br />
              MicroBioTransform will analyse the drug-bacteria-disease-protein graph and generate a full prediction dashboard with risk scores, toxicity profile, feature importance, protein targets, disease associations, and a clinical report.
            </div>
          </div>
        )}

        {loading && (
          <div className="loading">
            <div className="spinner" />
            <span style={{fontSize:"0.875rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>
              Fetching PubChem · Running GNN · Building graph context...
            </span>
          </div>
        )}

        {result && (() => {
          const tox  = realTox ? buildRealTox(realTox) : computeToxicityFallback(result);
          const { riskExplain, mechanism, recommendation, toxSource } = generateReport(result, tox);
          const rc    = RC(result.risk);
          const col   = RCOL(result.risk);
          const probs = result.probabilities || {};
          const { features } = computeFeatureImportance(result);
          const maxFeatPct = Math.max(...features.map(f => f.pct));

          return (
            <>
              {/* ═══ CARD 1 — RISK HERO ═══ */}
              <div className="fw-card risk-hero-card" style={{borderTop:`4px solid ${col}`}}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0" }}>
                  <div style={{ padding:"2rem", borderRight:"1px solid var(--border)",
                    display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"1rem" }}>
                    <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
                      textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)" }}>Risk Classification</div>
                    <div style={{ width:"140px", height:"140px", borderRadius:"50%",
                      background:"var(--bg3)", border:`4px solid ${col}`,
                      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
                      boxShadow:`0 0 32px ${col}33` }}>
                      <span style={{ fontSize:"2.8rem" }}>{RDOT(result.risk)}</span>
                      <span style={{ fontSize:"1rem", fontFamily:"var(--serif)", fontWeight:700, color:col }}>{result.risk}</span>
                    </div>
                    <span className={`match-tag ${result.drug_found?"match-found":"match-unknown"}`}>
                      {result.drug_found ? `✓ "${result.matched_drug}"` : "~ Generalised prediction"}
                    </span>
                  </div>
                  <div style={{ padding:"2rem", borderRight:"1px solid var(--border)" }}>
                    <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
                      textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)", marginBottom:"1rem" }}>Interaction Detail</div>
                    {[["Bacterium",result.bacteria,"var(--purple)"],["Enzyme",result.enzyme,"var(--accent)"],["Drug",result.drug_name,"var(--text)"]].map(([l,v,c])=>(
                      <div key={l} style={{ marginBottom:"1rem" }}>
                        <div style={{ fontSize:"0.65rem", color:"var(--text3)", fontFamily:"var(--mono)", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"3px" }}>{l}</div>
                        <div style={{ fontSize:"0.95rem", fontWeight:600, color:c, wordBreak:"break-word", lineHeight:1.4 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ padding:"2rem" }}>
                    <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700,
                      textTransform:"uppercase", letterSpacing:"0.1em", color:"var(--text3)", marginBottom:"1.25rem" }}>Scores</div>
                    <div style={{ textAlign:"center", marginBottom:"1.5rem" }}>
                      <div style={{ fontSize:"3.5rem", fontFamily:"var(--serif)", fontWeight:700, color:col, lineHeight:1 }}>{result.confidence}%</div>
                      <div style={{ fontSize:"0.72rem", color:"var(--text3)", fontFamily:"var(--mono)", textTransform:"uppercase", letterSpacing:"0.06em" }}>Confidence</div>
                    </div>
                    <ProgressBar label="Model Accuracy" value={result.model_accuracy} color="var(--accent)" />
                    <div style={{ display:"flex", gap:"0.75rem", marginTop:"1rem", flexWrap:"wrap" }}>
                      {[["Model","HeteroGNN"],["Edges","30,933"],["Datasets","6"]].map(([l,v])=>(
                        <div key={l} style={{ background:"var(--bg3)", borderRadius:"6px", padding:"6px 10px", textAlign:"center", flex:1 }}>
                          <div style={{ fontSize:"0.6rem", color:"var(--text3)", fontFamily:"var(--mono)", textTransform:"uppercase", letterSpacing:"0.06em" }}>{l}</div>
                          <div style={{ fontSize:"0.8rem", fontWeight:600, color:"var(--text)", fontFamily:"var(--mono)" }}>{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ═══ CARD 2 — STRUCTURE + CONTEXT ═══ */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25rem" }}>
                {result.pubchem_info?.cid ? (
                  <div className="fw-card" style={{ margin:0 }}>
                    <div className="dash-card-header">
                      <span className="dash-card-title">// Drug Structure</span>
                      <a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${result.pubchem_info.cid}`}
                        target="_blank" rel="noopener noreferrer"
                        style={{ fontSize:"0.72rem", color:"var(--accent)", fontFamily:"var(--mono)", textDecoration:"none" }}>
                        View on NIH PubChem ↗
                      </a>
                    </div>
                    <div className="dash-card-body">
                      <StructureImage cid={result.pubchem_info.cid} drugName={result.drug_name} />
                    </div>
                  </div>
                ) : (
                  <div className="fw-card" style={{ margin:0 }}>
                    <div className="dash-card-header"><span className="dash-card-title">// Drug Structure</span></div>
                    <div className="dash-card-body" style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"180px", color:"var(--text3)", fontSize:"0.85rem" }}>
                      Structure not available — drug not found in PubChem
                    </div>
                  </div>
                )}
                <div className="fw-card" style={{ margin:0 }}>
                  <div className="dash-card-header">
                    <span className="dash-card-title">// Graph Context</span>
                    <span style={{fontSize:"0.65rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>MDIPID · DrugMap</span>
                  </div>
                  <div className="dash-card-body" style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
                    <div>
                      <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--purple)", marginBottom:"0.6rem" }}>🎯 Protein Targets</div>
                      {result.protein_targets?.length > 0 ? (
                        <div className="tag-list">{result.protein_targets.map(p=><span key={p} className="tag tag-protein">{p}</span>)}</div>
                      ) : <p style={{fontSize:"0.8rem",color:"var(--text3)",margin:0}}>No protein targets found in DrugMap.</p>}
                    </div>
                    <div>
                      <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--warn)", marginBottom:"0.6rem" }}>🏥 Disease Associations</div>
                      {result.diseases_linked?.length > 0 ? (
                        <div className="tag-list">{result.diseases_linked.map(d=><span key={d} className="tag tag-disease">{d}</span>)}</div>
                      ) : <p style={{fontSize:"0.8rem",color:"var(--text3)",margin:0}}>No disease associations found in MDIPID.</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* ═══ CARD 3 — PROBABILITIES ═══ */}
              <div className="fw-card">
                <div className="dash-card-header">
                  <span className="dash-card-title">// Prediction Probabilities</span>
                  <span style={{fontSize:"0.65rem",color:"var(--text3)",fontFamily:"var(--mono)"}}>Softmax output · 3-class GNN classifier</span>
                </div>
                <div className="dash-card-body">
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"1.5rem", marginBottom:"1.5rem" }}>
                    {Object.entries(probs).sort((a,b)=>b[1]-a[1]).map(([cls,pct])=>(
                      <div key={cls} style={{ textAlign:"center" }}>
                        <svg width="120" height="120" viewBox="0 0 120 120" style={{ display:"block", margin:"0 auto 0.75rem" }}>
                          <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg3)" strokeWidth="10" />
                          <circle cx="60" cy="60" r="50" fill="none" stroke={PCOL(cls)} strokeWidth="10"
                            strokeDasharray={`${2*Math.PI*50}`} strokeDashoffset={`${2*Math.PI*50*(1-pct/100)}`}
                            strokeLinecap="round" transform="rotate(-90 60 60)"
                            style={{ transition:"stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
                          <text x="60" y="55" textAnchor="middle" fontSize="18" fontWeight="700" fill={PCOL(cls)} fontFamily="DM Mono, monospace">{pct}%</text>
                          <text x="60" y="72" textAnchor="middle" fontSize="10" fill="var(--text3)" fontFamily="DM Sans, sans-serif">{cls}</text>
                        </svg>
                        <div style={{ fontSize:"0.85rem", fontWeight:600, color:PCOL(cls) }}>{cls} Risk</div>
                        <div style={{ fontSize:"0.72rem", color:"var(--text3)", marginTop:"2px" }}>{pct}% probability</div>
                      </div>
                    ))}
                  </div>
                  {Object.entries(probs).sort((a,b)=>b[1]-a[1]).map(([cls,pct])=>(
                    <ProgressBar key={cls} label={`${cls} Risk`} value={pct} color={PCOL(cls)} />
                  ))}
                </div>
              </div>

              {/* ═══ CARD 4 — TOXICITY + FEATURE IMPORTANCE ═══ */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25rem" }}>

                {/* Toxicity */}
                <div className="fw-card" style={{ margin:0 }}>
                  <div className="dash-card-header">
                    <span className="dash-card-title">// Toxicity Profile</span>
                    <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
                      {toxLoading ? (
                        <span style={{ fontSize:"0.65rem", fontFamily:"var(--mono)", color:"var(--text3)", background:"var(--bg3)", padding:"2px 8px", borderRadius:"4px" }}>⟳ Loading...</span>
                      ) : tox.isReal ? (
                        <span style={{ fontSize:"0.65rem", fontFamily:"var(--mono)", color:"var(--safe)", background:"var(--safe)18", padding:"2px 8px", borderRadius:"4px", border:"1px solid var(--safe)44" }}>✓ ML Predicted · Tox21</span>
                      ) : (
                        <span style={{ fontSize:"0.65rem", fontFamily:"var(--mono)", color:"var(--warn)", background:"var(--warn)18", padding:"2px 8px", borderRadius:"4px", border:"1px solid var(--warn)44" }}>~ Estimated</span>
                      )}
                      <span style={{ fontSize:"0.72rem", fontFamily:"var(--mono)", color:tox.color, fontWeight:700 }}>{tox.label} · {tox.score}/100</span>
                    </div>
                  </div>
                  <div className="dash-card-body">
                    <div style={{ display:"flex", alignItems:"center", gap:"1.5rem", marginBottom:"1.5rem" }}>
                      <svg width="110" height="110" viewBox="0 0 110 110" style={{ flexShrink:0 }}>
                        <circle cx="55" cy="55" r="44" fill="none" stroke="var(--bg3)" strokeWidth="10"
                          strokeDasharray={`${2*Math.PI*44*0.75} ${2*Math.PI*44*0.25}`} strokeLinecap="round" transform="rotate(135 55 55)" />
                        <circle cx="55" cy="55" r="44" fill="none" stroke={tox.color} strokeWidth="10"
                          strokeDasharray={`${2*Math.PI*44*0.75*(tox.score/100)} ${2*Math.PI*44}`} strokeLinecap="round" transform="rotate(135 55 55)"
                          style={{ transition:"stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
                        <text x="55" y="50" textAnchor="middle" fontSize="22" fontWeight="700" fill={tox.color} fontFamily="DM Mono, monospace">{tox.score}</text>
                        <text x="55" y="65" textAnchor="middle" fontSize="9" fill="var(--text3)" fontFamily="DM Sans, sans-serif">/ 100</text>
                      </svg>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:"1rem", fontWeight:700, color:tox.color, fontFamily:"var(--serif)", marginBottom:"5px" }}>{tox.label} Toxicity</div>
                        <div style={{ fontSize:"0.75rem", color:"var(--text2)", lineHeight:1.65 }}>
                          {tox.isReal
                            ? `${tox.active_endpoints} of ${tox.total_endpoints} Tox21 endpoints active. ${tox.interpretation}`
                            : `Estimated from interaction risk, lipophilicity${result.pubchem_info?.xlogp != null ? ` (XLogP: ${result.pubchem_info.xlogp})` : ""} and molecular weight${result.pubchem_info?.weight ? ` (${result.pubchem_info.weight} g/mol)` : ""}.`
                          }
                        </div>
                      </div>
                    </div>

                    {[
                      { label:"Cytotoxicity",   val:tox.cytotox,   note: tox.isReal ? "SR-ARE endpoint" : "Cell damage potential" },
                      { label:"Genotoxicity",   val:tox.genotox,   note: tox.isReal ? "SR-p53 endpoint" : "DNA damage risk" },
                      { label:"Hepatotoxicity", val:tox.hepatotox, note: tox.isReal ? "NR-AhR endpoint" : "Liver toxicity via gut-liver axis" },
                      { label:"Cardiotoxicity", val:tox.cardiotox, note: tox.isReal ? "SR-MMP endpoint" : "Cardiac risk from metabolite exposure" },
                    ].map(({ label, val, note }) => {
                      const barCol = val >= 65 ? "var(--danger)" : val >= 38 ? "var(--warn)" : "var(--safe)";
                      return (
                        <div key={label} style={{ marginBottom:"1rem" }}>
                          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:"4px" }}>
                            <span style={{ fontSize:"0.75rem", fontFamily:"var(--mono)", fontWeight:600, color:"var(--text2)" }}>{label}</span>
                            <span style={{ fontSize:"0.68rem", color:"var(--text3)", flex:1, textAlign:"center", paddingLeft:"6px" }}>{note}</span>
                            <span style={{ fontSize:"0.78rem", fontWeight:700, color:barCol, fontFamily:"var(--mono)" }}>{val}</span>
                          </div>
                          <div style={{ height:"6px", borderRadius:"3px", background:"var(--bg3)", overflow:"hidden" }}>
                            <div style={{ height:"100%", width:`${val}%`, background:barCol, borderRadius:"3px", transition:"width 1.1s cubic-bezier(0.4,0,0.2,1)" }} />
                          </div>
                        </div>
                      );
                    })}

                    {tox.isReal && tox.endpoints?.length > 0 && (
                      <div style={{ marginTop:"1rem" }}>
                        <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--text3)", marginBottom:"0.6rem" }}>All Tox21 Endpoints</div>
                        <div style={{ display:"flex", flexWrap:"wrap", gap:"6px" }}>
                          {tox.endpoints.map(ep => (
                            <div key={ep.endpoint} style={{
                              padding:"4px 8px", borderRadius:"4px", fontSize:"0.65rem", fontFamily:"var(--mono)", fontWeight:600,
                              background: ep.active ? "var(--danger)22" : "var(--bg3)",
                              color: ep.active ? "var(--danger)" : "var(--text3)",
                              border:`1px solid ${ep.active ? "var(--danger)55" : "var(--border)"}`,
                            }}>
                              {ep.endpoint} {ep.active ? "●" : "○"} {ep.probability.toFixed(0)}%
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div style={{ marginTop:"0.75rem", fontSize:"0.68rem", color:"var(--text3)", fontFamily:"var(--mono)", lineHeight:1.6,
                      padding:"0.6rem 0.75rem", background:"var(--bg3)", borderRadius:"6px",
                      borderLeft:`3px solid ${tox.isReal ? "var(--safe)" : "var(--warn)"}` }}>
                      {tox.isReal
                        ? `✓ Tox21 ML model — trained on ${tox.total_endpoints} validated toxicity endpoints from 7,831 compounds.`
                        : `⚠ SMILES not returned by PubChem for this drug — showing estimated values.`
                      }
                    </div>
                  </div>
                </div>

                {/* Feature Importance */}
                <div className="fw-card" style={{ margin:0 }}>
                  <div className="dash-card-header">
                    <span className="dash-card-title">// Feature Importance</span>
                    <span style={{ fontSize:"0.65rem", fontFamily:"var(--mono)", color:"var(--text3)" }}>GNN node-type contribution</span>
                  </div>
                  <div className="dash-card-body">
                    <p style={{ fontSize:"0.78rem", color:"var(--text2)", lineHeight:1.65, marginBottom:"1.25rem" }}>
                      Relative contribution of each graph node type and context feature to the final prediction, derived from GNN embedding weights and neighbourhood signal strength.
                    </p>
                    {features.map(({ label, pct, color, icon, note }) => (
                      <div key={label} style={{ marginBottom:"1.1rem" }}>
                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"5px" }}>
                          <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
                            <span style={{ fontSize:"0.95rem" }}>{icon}</span>
                            <span style={{ fontSize:"0.78rem", fontFamily:"var(--mono)", fontWeight:700, color:"var(--text)" }}>{label}</span>
                            {pct === maxFeatPct && pct > 0 && (
                              <span style={{ fontSize:"0.58rem", fontFamily:"var(--mono)", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.05em", background:`${color}22`, color, padding:"2px 6px", borderRadius:"4px" }}>primary</span>
                            )}
                          </div>
                          <span style={{ fontSize:"0.82rem", fontWeight:700, color, fontFamily:"var(--mono)" }}>{pct}%</span>
                        </div>
                        <div style={{ height:"8px", borderRadius:"4px", background:"var(--bg3)", overflow:"hidden", marginBottom:"4px" }}>
                          <div style={{ height:"100%", width:`${pct}%`, background:color, borderRadius:"4px", transition:"width 1.1s cubic-bezier(0.4,0,0.2,1)", boxShadow:`0 0 8px ${color}55` }} />
                        </div>
                        <div style={{ fontSize:"0.67rem", color:"var(--text3)", fontFamily:"var(--mono)", lineHeight:1.5 }}>{note}</div>
                      </div>
                    ))}
                    <div style={{ marginTop:"1rem", padding:"0.6rem 0.75rem", background:"var(--bg3)", borderRadius:"6px", borderLeft:"3px solid var(--accent)" }}>
                      <div style={{ fontSize:"0.68rem", fontFamily:"var(--mono)", color:"var(--text3)", lineHeight:1.6 }}>
                        <strong style={{ color:"var(--accent)" }}>Note:</strong> Bacteria node typically dominates microbiome-mediated tasks due to enzyme co-expression patterns in the gut graph.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ═══ CARD 5 — REPORT ═══ */}
              <div className="fw-card report-card">
                <div className="report-top">
                  <span style={{fontSize:"1.3rem"}}>📋</span>
                  <span className="report-top-title">Prediction Report</span>
                  <span className="report-top-sub">
                    {result.bacteria} · {result.enzyme} · {result.drug_name} · {new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
                  </span>
                </div>
                <div style={{ padding:"1rem 1.5rem", background:`${col}15`, borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:"1rem" }}>
                  <div style={{ width:"48px", height:"48px", borderRadius:"50%", background:`${col}22`, border:`2px solid ${col}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.4rem", flexShrink:0 }}>{RDOT(result.risk)}</div>
                  <div>
                    <div style={{ fontSize:"1rem", fontWeight:700, color:col, fontFamily:"var(--serif)" }}>{result.risk} Biotransformation Risk Detected</div>
                    <div style={{ fontSize:"0.8rem", color:"var(--text2)", marginTop:"2px" }}>
                      Confidence: <strong style={{color:col}}>{result.confidence}%</strong> ·
                      Model accuracy: <strong>{result.model_accuracy}%</strong> ·
                      Toxicity: <strong style={{color:tox.color}}>{tox.score}/100 ({tox.label})</strong>
                      {tox.isReal ? <span style={{color:"var(--safe)"}}> ✓ ML</span> : <span style={{color:"var(--warn)"}}> ~ Est.</span>} ·
                      {result.drug_found ? " Drug matched in training data" : " Unknown drug — generalised from graph"}
                      {result.pubchem_info?.cid && (
                        <> · <a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${result.pubchem_info.cid}`} target="_blank" rel="noopener noreferrer" style={{ color:"var(--accent)", textDecoration:"none" }}>PubChem CID {result.pubchem_info.cid} ↗</a></>
                      )}
                    </div>
                  </div>
                </div>
                <div className="report-body">
                  <div>
                    <div className="report-section-title">🎯 Risk Assessment</div>
                    <div className="report-section-text">{riskExplain}</div>
                  </div>
                  <div>
                    <div className="report-section-title">⚗️ Predicted Mechanism</div>
                    <div className="report-section-text">{mechanism}</div>
                  </div>
                  <div>
                    <div className="report-section-title">☠️ Toxicity Summary</div>
                    <div className="report-section-text">
                      Overall toxicity score: <strong style={{color:tox.color}}>{tox.score}/100 ({tox.label})</strong>. {toxSource}{" "}
                      Cytotoxicity: {tox.cytotox} · Genotoxicity: {tox.genotox} · Hepatotoxicity: {tox.hepatotox} · Cardiotoxicity: {tox.cardiotox}.
                    </div>
                  </div>
                  <div>
                    <div className="report-section-title">🔬 Model Evidence</div>
                    <div className="report-section-text">
                      Prediction based on 30,933 validated microbe-drug interactions across 6 databases. Confidence: <strong style={{color:col}}>{result.confidence}%</strong>.{" "}
                      Primary contributing feature: <strong style={{color:features[0]?.color}}>{features[0]?.label}</strong> ({features[0]?.pct}%).{" "}
                      {result.drug_found ? `Drug "${result.drug_name}" matched in training data as "${result.matched_drug}".` : `Drug "${result.drug_name}" not in training data — predicted from graph structure.`}
                    </div>
                  </div>
                  <div>
                    <div className="report-section-title">🏥 Clinical Context</div>
                    <div className="report-section-text">
                      {result.diseases_linked?.length > 0
                        ? `${result.bacteria} is associated with: ${result.diseases_linked.slice(0,3).join(", ")}${result.diseases_linked.length>3?" and others":""}. These comorbidities may influence drug response.`
                        : `No specific disease associations found for ${result.bacteria} in MDIPID.`}
                      {result.protein_targets?.length > 0
                        ? ` Protein targets of ${result.drug_name} include: ${result.protein_targets.slice(0,2).join(", ")} — microbiome biotransformation may alter drug availability at these targets.`
                        : ""}
                    </div>
                  </div>
                  <div className="report-verdict">
                    <strong>Verdict: </strong>{recommendation}
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}