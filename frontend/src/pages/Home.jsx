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






import { Link } from "react-router-dom";

const FEATURES = [
  { icon: "🦠", title: "2,148 Gut Bacteria", desc: "Species and genus-level microorganisms from gutMGene, MDIPID, and MiMeDB — the most comprehensive gut microbiome coverage available." },
  { icon: "⚗️", title: "36 Microbial Enzymes", desc: "Beta-glucuronidase, Azoreductase, Bile salt hydrolase, Nitroreductase and more — covering all major biotransformation enzyme families." },
  { icon: "💊", title: "43,012 Drug Nodes", desc: "Drugs from gutMGene and DrugMap — each enriched with Tox21 toxicity endpoint features and therapeutic target data." },
  { icon: "🔗", title: "6 Integrated Databases", desc: "gutMGene · DrugMap · MDIPID · MiMeDB · Tox21 · RetroRules fused into one unified knowledge graph for richer predictions." },
  { icon: "🧫", title: "Metabolite Prediction", desc: "Predicts gut-produced metabolites from the drug using microbe-metabolite links from gutMGene and MiMeDB databases." },
  { icon: "📋", title: "Prediction Report", desc: "Every prediction includes a detailed clinical interpretation report explaining the mechanism, risk context, and recommended actions." },
];

export default function Home() {
  return (
    <div className="page">
      <div className="home-hero">
        <div className="hero-badge">🧬 AI-Powered · 6 Databases · 75.03% Accuracy</div>
        <h1 className="hero-title">
          <span>MicroBioTransform</span>:<br />AI-Powered Drug Biotransformation Analysis
        </h1>
        <p className="hero-subtitle">
          Predict how specific gut bacteria and their enzymes transform drugs in the human gut — with disease context, metabolite production, protein targets, and a full clinical interpretation report.
        </p>
        <div className="hero-buttons">
          <Link to="/predict" className="btn-primary">Start Predicting →</Link>
          <Link to="/explorer" className="btn-secondary">Explore Graph</Link>
        </div>
      </div>

      <div className="stats-bar">
        {[["75.03%","Test Accuracy"],["30,933","Training Edges"],["42,934","Drug Nodes"],["5,794","Bacteria Nodes"]].map(([n,l]) => (
          <div key={l} className="stat-item">
            <div className="stat-number">{n}</div>
            <div className="stat-label">{l}</div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: "1.25rem" }}>
        <h2 style={{ fontFamily:"var(--serif)", fontSize:"1.5rem", fontWeight:700, color:"var(--text)", marginBottom:"0.4rem" }}>
          What MicroBioTransform Does
        </h2>
        <p style={{ color:"var(--text3)", fontSize:"0.875rem" }}>
          An AI prescreening tool for gut microbiome-mediated drug biotransformation — combining 6 biological databases into one heterogeneous graph for richer, context-aware predictions.
        </p>
      </div>

      <div className="features-grid">
        {FEATURES.map(f => (
          <div key={f.title} className="feature-card">
            <div className="feature-icon">{f.icon}</div>
            <div className="feature-title">{f.title}</div>
            <div className="feature-desc">{f.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"2rem", textAlign:"center", marginTop:"1rem" }}>
        <h3 style={{ fontFamily:"var(--serif)", fontSize:"1.3rem", color:"var(--text)", marginBottom:"0.6rem" }}>
          Ready to analyse a drug-microbiome interaction?
        </h3>
        <p style={{ color:"var(--text3)", fontSize:"0.875rem", marginBottom:"1.5rem" }}>
          Select a gut bacterium, enzyme, and drug — MicroBioTransform analyses the full graph context and generates a detailed prediction report.
        </p>
        <Link to="/predict" className="btn-primary">Open Predictor →</Link>
      </div>
    </div>
  );
}