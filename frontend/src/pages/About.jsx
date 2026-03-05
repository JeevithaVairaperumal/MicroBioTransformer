export default function About() {
  return (
    <div className="page">
      <div className="page-header">
        <h1>About MicroBioTransform GNN</h1>
        <p>A heterogeneous graph neural network for gut microbiome–mediated drug biotransformation prediction.</p>
      </div>
      <div className="about-grid">
        <div className="about-card">
          <h3>What is this tool?</h3>
          <p>MicroBioTransform GNN predicts how specific gut bacteria and their enzymes may transform drugs in the human gut using a Heterogeneous Graph Neural Network trained on 6 integrated biological databases.</p>
          <p>Unlike traditional ML models that treat each interaction independently, our GNN learns from the graph structure — propagating information across drug-bacteria-disease-protein relationships simultaneously.</p>
        </div>
        <div className="about-card">
          <h3>GNN Architecture</h3>
          <ul>
            <li><strong>Model:</strong> HeteroGNN with 3× SAGEConv layers</li>
            <li><strong>Parameters:</strong> 729,603 trainable</li>
            <li><strong>Node types:</strong> drug, bacteria, enzyme, disease, protein</li>
            <li><strong>Edge types:</strong> interacts, impacts, associated_with, expresses</li>
            <li><strong>Hidden dim:</strong> 128 · Dropout: 0.3</li>
            <li><strong>Test Accuracy:</strong> 75.03% on 6,187 held-out interactions</li>
          </ul>
        </div>
        <div className="about-card">
          <h3>Integrated Databases</h3>
          <ul>
            <li><strong>gutMGene</strong> — 32,695 microbe-drug interactions (primary labels)</li>
            <li><strong>DrugMap</strong> — 43,012 drugs, targets, metabolism enzymes</li>
            <li><strong>MDIPID</strong> — Microbiota-disease-protein network (15,145 edges)</li>
            <li><strong>MiMeDB</strong> — Metabolite structures, microbe taxonomy</li>
            <li><strong>Tox21</strong> — 12 toxicity endpoint features per drug</li>
            <li><strong>RetroRules</strong> — Biochemical reaction SMARTS rules</li>
          </ul>
        </div>
        <div className="about-card">
          <h3>Graph Statistics</h3>
          <ul>
            <li><strong>Drug nodes:</strong> 42,934</li>
            <li><strong>Bacteria nodes:</strong> 5,794</li>
            <li><strong>Disease nodes:</strong> 481</li>
            <li><strong>Protein nodes:</strong> 4,797</li>
            <li><strong>Drug→Bacteria edges:</strong> 30,933 (labelled)</li>
            <li><strong>Bacteria→Disease edges:</strong> 15,099</li>
            <li><strong>Bacteria→Protein edges:</strong> 6,674</li>
            <li><strong>Drug→Bacteria (DEIM) edges:</strong> 4,752</li>
          </ul>
        </div>
        <div className="about-card">
          <h3>Risk Classification</h3>
          <ul>
            <li><strong>🔴 High Risk</strong> — Toxic metabolite formation, harmful activation, carcinogenicity, adverse effects</li>
            <li><strong>🟠 Medium Risk</strong> — Drug biotransformation or modification altering efficacy or pharmacokinetics</li>
            <li><strong>🟢 Low Risk</strong> — Detoxification, inactivation, or minimal metabolic impact</li>
          </ul>
          <p style={{ marginTop: "0.75rem" }}>Labels derived from mechanism-of-action text in gutMGene using keyword-based classification with manual validation.</p>
        </div>
        <div className="about-card">
          <h3>Known Limitations</h3>
          <ul>
            <li>75% accuracy — some uncertainty remains, especially for rare drug classes</li>
            <li>Low class precision may be affected by label imbalance (15,436 Low vs 2,880 Medium)</li>
            <li>No strain-level bacteria resolution — genus/species level only</li>
            <li>Protein and disease context edges improve embeddings but are not direct prediction inputs</li>
            <li>Unknown drugs predicted via graph generalisation — less reliable than matched drugs</li>
          </ul>
        </div>
        <div className="disclaimer about-card">
          <h3>⚠ Disclaimer</h3>
          <p>This tool is intended for research and educational purposes only. Predictions should not be used for clinical decision-making without validation from qualified medical professionals. The developers make no warranty regarding accuracy or completeness for any specific clinical scenario. Always consult validated pharmacological sources before making drug-related decisions.</p>
        </div>
      </div>
    </div>
  );
}