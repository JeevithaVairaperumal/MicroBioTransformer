// import { Link } from "react-router-dom";

// const FEATURES = [
//   { icon: "🕸️", title: "Heterogeneous GNN", desc: "3-layer SAGEConv network trained on 30,933 drug-bacteria interaction edges across 5 node types and 4 edge types." },
//   { icon: "🦠", title: "42,934 Drug Nodes", desc: "Covers drugs from gutMGene + DrugMap databases, each enriched with Tox21 toxicity endpoint features." },
//   { icon: "🧫", title: "5,794 Bacteria Nodes", desc: "Integrated from gutMGene, MDIPID, and MiMeDB — enriched with disease association and protein expression context." },
//   { icon: "🔗", title: "6 Fused Databases", desc: "gutMGene · DrugMap · MDIPID · MiMeDB · Tox21 · RetroRules combined into one unified knowledge graph." },
//   { icon: "💊", title: "Metabolite Prediction", desc: "Predicts gut-produced metabolites from the drug using microbe-metabolite links from gutMGene and MiMeDB." },
//   { icon: "🎯", title: "Protein Targets", desc: "Shows drug therapeutic targets from DrugMap — understand the full drug-protein-microbe interaction chain." },
// ];

// export default function Home() {
//   return (
//     <div className="page">
//       <div className="home-hero">
//         <div className="hero-badge">🕸 Heterogeneous GNN · 6 Databases · 75.03% Accuracy</div>
//         <h1 className="hero-title">
//           Graph Neural Network for<br /><span>Microbiome–Drug Prediction</span>
//         </h1>
//         <p className="hero-subtitle">
//           A heterogeneous GNN trained on 30,933 gut microbiome–drug interactions across 6 integrated databases. Predicts biotransformation risk with disease context, metabolite production, and protein targets.
//         </p>
//         <div className="hero-buttons">
//           <Link to="/predict" className="btn-primary">Start Predicting →</Link>
//           <Link to="/explorer" className="btn-secondary">Explore Graph</Link>
//         </div>
//       </div>

//       <div className="stats-bar">
//         {[
//           ["75.03%","Test Accuracy"],
//           ["30,933","Training Edges"],
//           ["42,934","Drug Nodes"],
//           ["5,794","Bacteria Nodes"],
//         ].map(([n,l]) => (
//           <div key={l} className="stat-item">
//             <div className="stat-number">{n}</div>
//             <div className="stat-label">{l}</div>
//           </div>
//         ))}
//       </div>

//       <div style={{ marginBottom: "1.25rem" }}>
//         <h2 style={{ fontFamily: "var(--serif)", fontSize: "1.5rem", fontWeight: 700, color: "var(--text)", marginBottom: "0.4rem" }}>
//           What Makes This Different
//         </h2>
//         <p style={{ color: "var(--text3)", fontSize: "0.875rem" }}>
//           Unlike traditional ML models, our GNN learns from the graph structure of drug-bacteria relationships across multiple biological databases simultaneously.
//         </p>
//       </div>

//       <div className="features-grid">
//         {FEATURES.map(f => (
//           <div key={f.title} className="feature-card">
//             <div className="feature-icon">{f.icon}</div>
//             <div className="feature-title">{f.title}</div>
//             <div className="feature-desc">{f.desc}</div>
//           </div>
//         ))}
//       </div>

//       <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "2rem", textAlign: "center", marginTop: "1rem" }}>
//         <h3 style={{ fontFamily: "var(--serif)", fontSize: "1.3rem", color: "var(--text)", marginBottom: "0.6rem" }}>
//           Ready to predict a drug-microbiome interaction?
//         </h3>
//         <p style={{ color: "var(--text3)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
//           Select a gut bacterium, enzyme, and drug — the GNN analyses the full graph context.
//         </p>
//         <Link to="/predict" className="btn-primary">Open GNN Predictor →</Link>
//       </div>
//     </div>
//   );
// }






// import { Link } from "react-router-dom";

// const FEATURES = [
//   { icon: "🦠", title: "2,148 Gut Bacteria", desc: "Species and genus-level microorganisms from gutMGene, MDIPID, and MiMeDB — the most comprehensive gut microbiome coverage available." },
//   { icon: "⚗️", title: "36 Microbial Enzymes", desc: "Beta-glucuronidase, Azoreductase, Bile salt hydrolase, Nitroreductase and more — covering all major biotransformation enzyme families." },
//   { icon: "💊", title: "43,012 Drug Nodes", desc: "Drugs from gutMGene and DrugMap — each enriched with Tox21 toxicity endpoint features and therapeutic target data." },
//   { icon: "🔗", title: "6 Integrated Databases", desc: "gutMGene · DrugMap · MDIPID · MiMeDB · Tox21 · RetroRules fused into one unified knowledge graph for richer predictions." },
//   { icon: "🧫", title: "Metabolite Prediction", desc: "Predicts gut-produced metabolites from the drug using microbe-metabolite links from gutMGene and MiMeDB databases." },
//   { icon: "📋", title: "Prediction Report", desc: "Every prediction includes a detailed clinical interpretation report explaining the mechanism, risk context, and recommended actions." },
// ];

// export default function Home() {
//   return (
//     <div className="page">
//       <div className="home-hero">
//         <div className="hero-badge">🧬 AI-Powered · 6 Databases · 75.03% Accuracy</div>
//         <h1 className="hero-title">
//           <span>MicroBioTransform</span>:<br />AI-Powered Drug Biotransformation Analysis
//         </h1>
//         <p className="hero-subtitle">
//           Predict how specific gut bacteria and their enzymes transform drugs in the human gut — with disease context, metabolite production, protein targets, and a full clinical interpretation report.
//         </p>
//         <div className="hero-buttons">
//           <Link to="/predict" className="btn-primary">Start Predicting →</Link>
//           <Link to="/explorer" className="btn-secondary">Explore Graph</Link>
//         </div>
//       </div>

//       <div className="stats-bar">
//         {[["75.03%","Test Accuracy"],["30,933","Training Edges"],["42,934","Drug Nodes"],["5,794","Bacteria Nodes"]].map(([n,l]) => (
//           <div key={l} className="stat-item">
//             <div className="stat-number">{n}</div>
//             <div className="stat-label">{l}</div>
//           </div>
//         ))}
//       </div>

//       <div style={{ marginBottom: "1.25rem" }}>
//         <h2 style={{ fontFamily:"var(--serif)", fontSize:"1.5rem", fontWeight:700, color:"var(--text)", marginBottom:"0.4rem" }}>
//           What MicroBioTransform Does
//         </h2>
//         <p style={{ color:"var(--text3)", fontSize:"0.875rem" }}>
//           An AI prescreening tool for gut microbiome-mediated drug biotransformation — combining 6 biological databases into one heterogeneous graph for richer, context-aware predictions.
//         </p>
//       </div>

//       <div className="features-grid">
//         {FEATURES.map(f => (
//           <div key={f.title} className="feature-card">
//             <div className="feature-icon">{f.icon}</div>
//             <div className="feature-title">{f.title}</div>
//             <div className="feature-desc">{f.desc}</div>
//           </div>
//         ))}
//       </div>

//       <div style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"2rem", textAlign:"center", marginTop:"1rem" }}>
//         <h3 style={{ fontFamily:"var(--serif)", fontSize:"1.3rem", color:"var(--text)", marginBottom:"0.6rem" }}>
//           Ready to analyse a drug-microbiome interaction?
//         </h3>
//         <p style={{ color:"var(--text3)", fontSize:"0.875rem", marginBottom:"1.5rem" }}>
//           Select a gut bacterium, enzyme, and drug — MicroBioTransform analyses the full graph context and generates a detailed prediction report.
//         </p>
//         <Link to="/predict" className="btn-primary">Open Predictor →</Link>
//       </div>
//     </div>
//   );
// }












// src/pages/Home.jsx
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  { icon: "🦠", color: "#0ea5e9", title: "2,148 Gut Bacteria",   desc: "Species and genus-level microorganisms from gutMGene, MDIPID, and MiMeDB covering all major gut microbiome taxa." },
  { icon: "⚗️", color: "#06b6d4", title: "36 Microbial Enzymes", desc: "Beta-glucuronidase, Azoreductase, Bile salt hydrolase, Nitroreductase and more — all major biotransformation families." },
  { icon: "💊", color: "#8b5cf6", title: "43,012 Drug Nodes",    desc: "Drugs from gutMGene and DrugMap enriched with Tox21 toxicity endpoint features and therapeutic target data." },
  { icon: "🔗", color: "#f59e0b", title: "6 Integrated Databases", desc: "gutMGene · DrugMap · MDIPID · MiMeDB · Tox21 · RetroRules fused into one unified heterogeneous knowledge graph." },
  { icon: "☠",  color: "#ef4444", title: "Real Tox21 Toxicity",  desc: "12 Random Forest classifiers trained on 7,831 Tox21 compounds predict per-endpoint toxicity from Morgan fingerprints." },
  { icon: "📋", color: "#10b981", title: "Clinical Report",      desc: "Every prediction includes a detailed report explaining the mechanism, risk context, and recommended clinical actions." },
];

const STEPS = [
  { n:"01", title:"Select Bacterium",  desc:"Choose from 2,148 gut bacteria species from the dropdown" },
  { n:"02", title:"Choose Enzyme",     desc:"Select the microbial enzyme responsible for biotransformation" },
  { n:"03", title:"Enter Drug Name",   desc:"Type any drug name — we fetch molecular data from PubChem automatically" },
  { n:"04", title:"Get Full Report",   desc:"Receive risk classification, toxicity profile, and clinical interpretation" },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div style={{ fontFamily:"'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&family=DM+Mono:wght@400;500&display=swap');

        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes float  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }

        .home-feature-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 22px;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .home-feature-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 32px #0ea5e915;
          border-color: #bae6fd;
        }
        .step-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 24px;
          position: relative;
          transition: box-shadow 0.2s;
        }
        .step-card:hover { box-shadow: 0 4px 20px #0002; }
        .stat-pill {
          background: #f0f9ff;
          border: 1px solid #bae6fd;
          border-radius: 100px;
          padding: 6px 16px;
          font-size: 13px;
          font-family: 'DM Mono', monospace;
          color: #0284c7;
          font-weight: 500;
          white-space: nowrap;
        }
      `}</style>

      {/* ── HERO ── */}
      <div style={{
        background: "linear-gradient(160deg, #0c1a2e 0%, #0f2744 60%, #0c3058 100%)",
        padding: "72px 48px 64px",
        position: "relative", overflow: "hidden",
        animation: "fadeUp 0.6s ease",
      }}>
        {/* Background orbs */}
        <div style={{ position:"absolute", top:-100, right:-100, width:400, height:400, borderRadius:"50%", background:"#0ea5e908", pointerEvents:"none" }} />
        <div style={{ position:"absolute", bottom:-80, left:200, width:300, height:300, borderRadius:"50%", background:"#06b6d408", pointerEvents:"none" }} />

        <div style={{ maxWidth:680, position:"relative" }}>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:24 }}>
            {["🧬 AI-Powered","6 Databases","75.03% Accuracy","HeteroGNN"].map(t=>(
              <span key={t} className="stat-pill" style={{ background:"#ffffff12", border:"1px solid #ffffff20", color:"#7dd3fc" }}>{t}</span>
            ))}
          </div>

          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:46, fontWeight:800, color:"#f1f5f9", lineHeight:1.1, letterSpacing:"-0.03em", marginBottom:20 }}>
            AI-Powered Drug<br/>
            <span style={{ color:"#38bdf8" }}>Biotransformation</span><br/>
            Analysis
          </h1>

          <p style={{ color:"#94a3b8", fontSize:16, lineHeight:1.75, marginBottom:36, maxWidth:560 }}>
            Predict how specific gut bacteria and their enzymes transform drugs in the human gut — with disease context, toxicity profiling, protein targets, and a full clinical interpretation report.
          </p>

          <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
            <Link to={user ? "/predict" : "/login"} style={{
              padding:"13px 28px", background:"linear-gradient(135deg,#0ea5e9,#0284c7)",
              color:"#fff", borderRadius:10, textDecoration:"none",
              fontWeight:700, fontSize:15, letterSpacing:"0.01em",
              boxShadow:"0 4px 20px #0ea5e944",
              transition:"opacity 0.2s",
            }}>
              {user ? "Start Predicting →" : "Get Started Free →"}
            </Link>
            <Link to="/explorer" style={{
              padding:"13px 28px", background:"#ffffff12",
              color:"#e2e8f0", borderRadius:10, textDecoration:"none",
              fontWeight:600, fontSize:15, border:"1px solid #ffffff22",
            }}>
              Explore Graph
            </Link>
          </div>
        </div>
      </div>

      {/* ── STATS BAR ── */}
      <div style={{
        background:"#fff", borderBottom:"1px solid #e2e8f0",
        padding:"20px 48px",
        display:"flex", gap:40, flexWrap:"wrap", alignItems:"center",
      }}>
        {[["75.03%","Test Accuracy","#0ea5e9"],["30,933","Training Edges","#06b6d4"],["42,934","Drug Nodes","#8b5cf6"],["5,794","Bacteria Nodes","#f59e0b"],["12","Tox21 Endpoints","#ef4444"]].map(([n,l,c])=>(
          <div key={l} style={{ display:"flex", alignItems:"baseline", gap:6 }}>
            <span style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:c }}>{n}</span>
            <span style={{ fontSize:13, color:"#64748b", fontFamily:"'DM Mono',monospace" }}>{l}</span>
          </div>
        ))}
      </div>

      {/* ── CONTENT AREA ── */}
      <div style={{ padding:"48px 48px 64px", background:"#f8fafc" }}>

        {/* Features */}
        <div style={{ marginBottom:48 }}>
          <div style={{ marginBottom:28 }}>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:"#0f172a", marginBottom:8, letterSpacing:"-0.02em" }}>
              What MicroBioTransform Does
            </h2>
            <p style={{ color:"#64748b", fontSize:14, maxWidth:560 }}>
              An AI prescreening tool combining 6 biological databases into one heterogeneous knowledge graph for context-aware drug biotransformation predictions.
            </p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
            {FEATURES.map(f => (
              <div key={f.title} className="home-feature-card">
                <div style={{ width:40, height:40, borderRadius:10, background:`${f.color}15`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, marginBottom:14 }}>
                  {f.icon}
                </div>
                <div style={{ fontWeight:700, fontSize:15, color:"#0f172a", marginBottom:6, fontFamily:"'DM Sans',sans-serif" }}>{f.title}</div>
                <div style={{ fontSize:13, color:"#64748b", lineHeight:1.65 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div style={{ marginBottom:48 }}>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:"#0f172a", marginBottom:8, letterSpacing:"-0.02em" }}>
            How It Works
          </h2>
          <p style={{ color:"#64748b", fontSize:14, marginBottom:28 }}>Four simple steps to get a full biotransformation prediction</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16 }}>
            {STEPS.map((s,i) => (
              <div key={s.n} className="step-card">
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"#0ea5e9", fontWeight:700, letterSpacing:"0.1em", marginBottom:12 }}>{s.n}</div>
                {i < STEPS.length-1 && (
                  <div style={{ position:"absolute", top:"50%", right:-8, width:16, height:2, background:"#e2e8f0", zIndex:1 }} />
                )}
                <div style={{ fontWeight:700, fontSize:14, color:"#0f172a", marginBottom:6 }}>{s.title}</div>
                <div style={{ fontSize:13, color:"#64748b", lineHeight:1.6 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{
          background:"linear-gradient(135deg, #0c1a2e, #0f2744)",
          borderRadius:16, padding:"40px 48px",
          display:"flex", alignItems:"center", justifyContent:"space-between",
          flexWrap:"wrap", gap:24,
        }}>
          <div>
            <h3 style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:"#f1f5f9", marginBottom:8, letterSpacing:"-0.02em" }}>
              Ready to analyse a drug-microbiome interaction?
            </h3>
            <p style={{ color:"#64748b", fontSize:14, maxWidth:480 }}>
              Select a gut bacterium, enzyme, and drug — MicroBioTransform analyses the full graph context and generates a detailed prediction report in seconds.
            </p>
          </div>
          <Link to={user ? "/predict" : "/login"} style={{
            padding:"13px 32px", background:"linear-gradient(135deg,#0ea5e9,#0284c7)",
            color:"#fff", borderRadius:10, textDecoration:"none",
            fontWeight:700, fontSize:15, whiteSpace:"nowrap",
            boxShadow:"0 4px 20px #0ea5e944", flexShrink:0,
          }}>
            {user ? "Open Predictor →" : "Get Started →"}
          </Link>
        </div>
      </div>
    </div>
  );
}