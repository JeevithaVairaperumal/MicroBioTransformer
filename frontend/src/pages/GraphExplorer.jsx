import { useState, useEffect, useRef } from "react";
import axios from "axios";

const API = "http://localhost:8000";

const NODE_COLORS = {
  drug:     "#00d4aa",
  bacteria: "#6366f1",
  disease:  "#ffa502",
};

const RISK_COLORS = {
  High:    "#ff4757",
  Medium:  "#ffa502",
  Low:     "#2ed573",
  neutral: "#4a5568",
};

export default function GraphExplorer() {
  const svgRef   = useRef(null);
  const [nodes,  setNodes]  = useState([]);
  const [edges,  setEdges]  = useState([]);
  const [stats,  setStats]  = useState(null);
  const [loading,setLoading]= useState(true);
  const [selected, setSelected] = useState(null);
  const [simNodes, setSimNodes] = useState([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/graph/explorer`),
      axios.get(`${API}/`),
    ]).then(([gRes, sRes]) => {
      setNodes(gRes.data.nodes || []);
      setEdges(gRes.data.edges || []);
      setStats(sRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Simple force simulation
  useEffect(() => {
    if (!nodes.length) return;
    const W = 900, H = 520;
    const pos = nodes.map((n, i) => ({
      ...n,
      x: W/2 + Math.cos(2*Math.PI*i/nodes.length) * (n.type==="bacteria"?180:n.type==="drug"?120:240),
      y: H/2 + Math.sin(2*Math.PI*i/nodes.length) * (n.type==="bacteria"?180:n.type==="drug"?120:240),
      vx: 0, vy: 0,
    }));

    let frame;
    let current = pos;

    const step = () => {
      const idxMap = {};
      current.forEach((n,i) => idxMap[n.id] = i);
      const next = current.map(n => ({ ...n }));

      // Repulsion
      for (let i = 0; i < next.length; i++) {
        for (let j = i+1; j < next.length; j++) {
          const dx = next[i].x - next[j].x;
          const dy = next[i].y - next[j].y;
          const dist = Math.sqrt(dx*dx+dy*dy) || 1;
          const force = 1200 / (dist*dist);
          next[i].vx += force*dx/dist; next[i].vy += force*dy/dist;
          next[j].vx -= force*dx/dist; next[j].vy -= force*dy/dist;
        }
      }

      // Attraction along edges
      edges.forEach(e => {
        const si = idxMap[e.source], ti = idxMap[e.target];
        if (si===undefined||ti===undefined) return;
        const dx = next[ti].x - next[si].x;
        const dy = next[ti].y - next[si].y;
        const dist = Math.sqrt(dx*dx+dy*dy)||1;
        const force = dist * 0.015;
        next[si].vx += force*dx/dist; next[si].vy += force*dy/dist;
        next[ti].vx -= force*dx/dist; next[ti].vy -= force*dy/dist;
      });

      // Centre gravity
      next.forEach(n => {
        n.vx += (W/2 - n.x) * 0.005;
        n.vy += (H/2 - n.y) * 0.005;
        n.vx *= 0.85; n.vy *= 0.85;
        n.x = Math.max(30, Math.min(W-30, n.x + n.vx));
        n.y = Math.max(30, Math.min(H-30, n.y + n.vy));
      });

      current = next;
      setSimNodes([...next]);
      setTick(t => t+1);
    };

    let count = 0;
    const run = () => {
      if (count++ < 120) { step(); frame = requestAnimationFrame(run); }
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [nodes, edges]);

  const idxMap = {};
  simNodes.forEach((n,i) => idxMap[n.id] = i);

  return (
    <div className="graph-page">
      <div className="graph-header">
        <h1>Graph Explorer</h1>
        <p>Interactive visualisation of drug-bacteria-disease relationships from the GNN knowledge graph.</p>
      </div>

      {/* Stats */}
      <div className="graph-stats-row">
        {[
          ["42,934", "Drug Nodes"],
          ["5,794",  "Bacteria Nodes"],
          ["481",    "Disease Nodes"],
          ["4,797",  "Protein Nodes"],
        ].map(([n,l]) => (
          <div key={l} className="graph-stat">
            <div className="graph-stat-num">{n}</div>
            <div className="graph-stat-label">{l}</div>
          </div>
        ))}
      </div>

      {/* Graph Canvas */}
      <div className="graph-canvas-wrap">
        <div style={{ padding: "1rem 1.4rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "0.72rem", fontFamily: "var(--mono)", color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            // Top 15 bacteria · associated drugs · linked diseases
          </span>
          {selected && (
            <span style={{ fontSize: "0.78rem", color: "var(--accent)", fontFamily: "var(--mono)" }}>
              Selected: {selected.label} ({selected.type})
            </span>
          )}
        </div>

        {loading ? (
          <div style={{ height: "520px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div className="spinner" />
          </div>
        ) : (
          <svg ref={svgRef} width="100%" viewBox="0 0 900 520" style={{ display: "block", background: "var(--bg)" }}>
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="18" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0,0L10,5L0,10z" fill="var(--border2)" />
              </marker>
            </defs>

            {/* Edges */}
            {edges.map((e, i) => {
              const si = idxMap[e.source], ti = idxMap[e.target];
              if (si===undefined||ti===undefined) return null;
              const s = simNodes[si], t = simNodes[ti];
              return (
                <line key={i}
                  x1={s?.x||0} y1={s?.y||0} x2={t?.x||0} y2={t?.y||0}
                  stroke={RISK_COLORS[e.risk]||"var(--border2)"}
                  strokeWidth={e.risk==="High"?1.8:1.2}
                  strokeOpacity={0.5}
                  markerEnd="url(#arrow)"
                />
              );
            })}

            {/* Nodes */}
            {simNodes.map(n => (
              <g key={n.id} style={{ cursor: "pointer" }} onClick={() => setSelected(n)}>
                <circle
                  cx={n.x} cy={n.y}
                  r={n.type==="bacteria"?12:n.type==="drug"?8:6}
                  fill={NODE_COLORS[n.type]||"var(--text3)"}
                  fillOpacity={selected?.id===n.id?1:0.85}
                  stroke={selected?.id===n.id?"white":"transparent"}
                  strokeWidth={2}
                />
                {(n.type==="bacteria"||n.size>12) && (
                  <text x={n.x} y={n.y-14} textAnchor="middle"
                    fontSize="9" fill="var(--text2)" fontFamily="DM Mono, monospace">
                    {n.label?.length>18?n.label.slice(0,18)+"…":n.label}
                  </text>
                )}
              </g>
            ))}
          </svg>
        )}

        {/* Legend */}
        <div className="graph-legend">
          {[["#6366f1","Bacteria (top 15)"],["#00d4aa","Drug"],["#ffa502","Disease"],
            ["#ff4757","High Risk Edge"],["#ffa502","Medium Risk Edge"],["#2ed573","Low Risk Edge"]].map(([c,l]) => (
            <div key={l} className="legend-item">
              <div className="legend-dot" style={{ background: c }} />
              <span>{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Selected node detail */}
      {selected && (
        <div style={{ marginTop: "1.5rem", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "1.4rem" }}>
          <div style={{ fontSize: "0.68rem", fontFamily: "var(--mono)", color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem" }}>
            // Selected Node
          </div>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: NODE_COLORS[selected.type]||"var(--text3)", flexShrink: 0 }} />
            <div>
              <div style={{ fontFamily: "var(--serif)", fontSize: "1.1rem", fontWeight: 700, color: "var(--text)", marginBottom: "4px" }}>{selected.label}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text3)", textTransform: "capitalize", fontFamily: "var(--mono)" }}>
                Type: {selected.type} · Click another node to explore
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Database integration info */}
      <div style={{ marginTop: "1.5rem", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
        {[
          { name: "gutMGene", desc: "32,695 microbe-drug interactions · primary training labels", color: "var(--accent)" },
          { name: "MDIPID", desc: "15,145 microbiota-disease associations · bacteria context", color: "#6366f1" },
          { name: "DrugMap", desc: "43,012 drugs · therapeutic targets · metabolism enzymes", color: "#ffa502" },
        ].map(db => (
          <div key={db.name} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "1.25rem" }}>
            <div style={{ fontFamily: "var(--mono)", fontSize: "0.85rem", fontWeight: 700, color: db.color, marginBottom: "0.4rem" }}>{db.name}</div>
            <div style={{ fontSize: "0.78rem", color: "var(--text3)", lineHeight: 1.6 }}>{db.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}