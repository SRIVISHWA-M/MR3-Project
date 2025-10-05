
import React, { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, Stars, PresentationControls } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import "./App.css";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

export default function MR3Orchestrator() {
  const [log, setLog] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [form, setForm] = useState({ waste_type: "plastic", weight: 1.0, description: "Waste Description", energy: 8 });
  const [report, setReport] = useState(null);
  const addLog = (entry) => setLog((l) => [entry, ...l].slice(0, 8));
  ChartJS.register(ArcElement, Tooltip, Legend);

  const classifySimple = (description) => {
    const d = description.toLowerCase();
    if (d.includes("shiny") || d.includes("hard")) return { cat: "metal", conf: 0.9 };
    if (d.includes("flexible") || d.includes("soft")) return { cat: "plastic or textile", conf: 0.8 };
    return { cat: "other", conf: 0.5 };
  };

  const aiClassify = () => {
    const categories = ["plastic", "metal", "textile", "other"];
    const probs = categories.map(() => Math.random());
    const idx = probs.indexOf(Math.max(...probs));
    const confidence = probs[idx];
    return { cat: categories[idx], conf: confidence };
  };

  const decideAction = (category, weight, energy) => {
    if (category === "metal" && weight > 1 && energy > 5)
      return "Melt in thermal processor (high priority - recover 90% material).";
    if (category === "plastic or textile" || category === "plastic") {
      if (weight < 2) return "Reuse as insulation filler (low energy - mix with regolith).";
      return "Pyrolyze for recycling (needs 400-600°C - 60% yield).";
    }
    if (category === "textile") return "Shred for filters or patches (quick reuse).";
    return "Store for manual review (low priority - possible composite).";
  };

  const getRecommendation = (category) => {
    const recommendations = {
      metal: ["Melt into structural beams", "Compress into radiation shielding plates", "3D-print spare rover parts"],
      plastic: ["Convert into insulation foam", "Recycle into 3D printer filament", "Turn into container lids"],
      textile: ["Shred into air filters", "Use as patching fabric", "Turn into rope"],
      other: ["Store for manual sorting", "Mix into regolith bricks", "Convert to experimental biofuel"]
    };
    const options = recommendations[category] || recommendations['other'];
    return options[Math.floor(Math.random() * options.length)];
  };

  const handleProcess = async () => {
    setProcessing(true);
    addLog(`Scanning: ${form.weight}kg - ${form.description}`);
    await new Promise((r) => setTimeout(r, 1400));

    const simple = classifySimple(form.description);
    const ai = aiClassify();

    let category = ai.cat;
    let confidence = ai.conf;
    if (["plastic", "metal", "textile"].includes(form.waste_type)) {
      category = form.waste_type;
      confidence = 0.95;
    }

    const action = decideAction(category, Number(form.weight), Number(form.energy));
    const impact = (Number(form.weight) * 0.7).toFixed(1);
    const recommendation = getRecommendation(category);

    const rep = { weight: form.weight, category, action, confidence, impact, recommendation };
    setReport(rep);
    addLog(`Action: ${action}`);
    setProcessing(false);
  };

  const onChange = (k) => (ev) => setForm((f) => ({ ...f, [k]: ev.target ? ev.target.value : ev }));
  
  const getPieData = (category) => {
  switch (category) {
    case "metal":
      return [70, 10, 10, 10]; // Metals favor recycling
    case "plastic":
    case "plastic or textile":
      return [30, 50, 10, 10]; // Plastics favor reuse
    case "textile":
      return [20, 50, 20, 10]; 
    default:
      return [10, 30, 40, 20];
  }
};

  return (
    <div className="app-container">
      {/* Background */}
      <div className="background">
        <div className="orb purple"></div>
        <div className="orb blue"></div>
        <div className="orb pink"></div>
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`
            }}
            animate={{ y: [0, -30, 0], opacity: [0.2, 0.8, 0.2] }}
            transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 2 }}
          />
        ))}
        <div className="grid-overlay"></div>
      </div>

      {/* Left Panel */}
      <motion.div className="left-panel">
        <div className="header">
          <div className="logo">♻️</div>
          <div>
            <h1>MR3 Orchestrator</h1>
            <p>Mars Resource Recovery & Reuse</p>
          </div>
        </div>

        <div className="controls">
          <div className="control-item">
            <label>🔷 Waste Type</label>
            <select value={form.waste_type} onChange={onChange("waste_type")}>
              <option value="plastic">🔷 Plastic</option>
              <option value="metal">⚙️ Metal</option>
              <option value="textile">🧵 Textile</option>
              <option value="other">📦 Other</option>
            </select>
          </div>

          <div className="control-item">
            <label>⚖️ Weight (kg)</label>
            <input type="number" step="0.1" value={form.weight} onChange={onChange("weight")} />
          </div>

          <div className="control-item">
            <label>📝 Waste Description</label>
            <input value={form.description} onChange={onChange("description")} />
          </div>

          <div className="control-item">
            <label>⚡ Energy Available (kW)</label>
            <input type="number" step="0.1" value={form.energy} onChange={onChange("energy")} />
          </div>

          <button className={`process-btn ${processing ? "disabled" : ""}`} onClick={handleProcess} disabled={processing}>
            {processing ? "Processing…" : "🚀 Process Waste"}
          </button>
        </div>

        <div className="mission-log">
          <h3>Mission Log</h3>
          {log.length === 0 && <div className="empty-log">No events yet — run a scan to begin</div>}
          {log.map((l, i) => (
            <div key={i} className="log-item">{l}</div>
          ))}
        </div>
      </motion.div>

      {/* Right Panel */}
      <div className="canvas">
        <Canvas camera={{ position: [0, 2, 8], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1.2} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={0.3} />
          <PresentationControls global rotation={[0.05, 0.1, 0]} polar={[-Math.PI / 6, Math.PI / 6]} azimuth={[-Math.PI / 4, Math.PI / 4]}>
            <Float rotationIntensity={0.4} floatIntensity={0.6} speed={1.5}>
              <MarsSurface position={[-1.5, -1, 0]} />
              <ProcessingPod position={[1.8, 0, 0]} />
            </Float>
          </PresentationControls>
          <OrbitControls enablePan={false} enableZoom={true} enableRotate={true} />
        </Canvas>
      </div>

      {/* Recommendation Overlay */}
      {/* <AnimatePresence>
        {report && (
          <motion.div className="recommendation-card" onClick={() => setReport(null)}>
            <h2>Recommended Transformation</h2>
            <p>{report.recommendation}</p>
            <div>Category: {report.category}</div>
            <div>AI Confidence: {(report.confidence*100).toFixed(1)}%</div>
            <div>Suggested Action: {report.action}</div>
            <div>Impact: ~{report.impact} kg saved</div>
            <button>Close</button>
          </motion.div>
        )}
      </AnimatePresence> */}
      <AnimatePresence>
  {report && (
    <motion.div className="recommendation-card" onClick={() => setReport(null)}>
      <h2>Recommended Transformation</h2>
      <p>{report.recommendation}</p>
      <div>Category: {report.category}</div>
      <div>AI Confidence: {(report.confidence*100).toFixed(1)}%</div>
      <div>Suggested Action: {report.action}</div>
      <div>Impact: ~{report.impact} kg saved</div>

      {/* Pie Chart */}
      <div style={{ marginTop: "1rem" }}>
        <Pie
          data={{
            labels: ["Recycle", "Reuse", "Store", "Manual"],
            datasets: [{
              label: "Action Breakdown (%)",
              data: getPieData(report.category),
              backgroundColor: [
                "#8b5cf6",
                "#ec4899",
                "#3b82f6",
                "#facc15"
              ],
              borderColor: "#1a0b2e",
              borderWidth: 1
            }]
          }}
          options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }}
        />
      </div>

      <button>Close</button>
    </motion.div>
  )}
</AnimatePresence>

    </div>
  );
}

function MarsSurface(props) {
  const ref = useRef();
  useFrame((state, delta) => { if (ref.current) ref.current.rotation.y += delta * 0.08; });
  return (
    <group {...props}>
      <mesh ref={ref} position={[0, -0.2, 0]}>
        <sphereGeometry args={[1.6, 64, 64]} />
        <meshStandardMaterial color="#c1440e" metalness={0.3} roughness={0.7} emissive="#3d1a0f" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.2, 2.2, 0.4, 64]} />
        <meshStandardMaterial color="#1a1410" roughness={0.9} metalness={0.1} />
      </mesh>
    </group>
  );
}

function ProcessingPod(props) {
  const ref = useRef();
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += delta * 1; });
  return (
    <group {...props}>
      <mesh ref={ref}>
        <torusGeometry args={[0.8, 0.15, 32, 100]} />
        <meshStandardMaterial color="#8b5cf6" metalness={0.9} roughness={0.1} emissive="#6d28d9" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <coneGeometry args={[0.4, 0.8, 32]} />
        <meshStandardMaterial color="#1e1b4b" metalness={0.7} roughness={0.3} emissive="#312e81" emissiveIntensity={0.3} />
      </mesh>
      <Float floatIntensity={1.5} rotationIntensity={0.5} speed={2}>
        <mesh position={[0, 0.9, 0]}>
          <sphereGeometry args={[0.12, 32, 32]} />
          <meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={1.2} metalness={0.5} roughness={0.1} />
        </mesh>
      </Float>
    </group>
  );
}
