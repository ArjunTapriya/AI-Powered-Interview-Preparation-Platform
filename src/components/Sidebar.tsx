import { NavLink, useNavigate } from "react-router-dom";
import { BookOpen, BrainCircuit, ChartNoAxesCombined, ClipboardList, FileText, LayoutDashboard, Mic, Target, X } from "lucide-react";
import { useApp } from "../store/AppContext";

const destinations = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/roadmap", "Roadmap", BookOpen],
  ["/interview-practice", "Mock Interviews", Mic],
  ["/evaluation", "Reports", ChartNoAxesCombined],
  ["/ai-feedback", "AI Feedback", Target],
  ["/resume", "Resume Intelligence", FileText],
  ["/notes", "Notes & Resources", ClipboardList],
] as const;

export function Sidebar({ close }: { close?: () => void }) {
  const { activePersona, setActivePersona, setCurrentEvaluationId, user } = useApp();
  const navigate = useNavigate();
  return (
    <aside className="prep-nav">
      <div className="prep-brand"><BrainCircuit aria-hidden="true" />Interview Prep
        {close && <button aria-label="Close navigation" onClick={close}><X /></button>}
      </div>
      <nav aria-label="Main navigation">
        {destinations.map(([path, label, Icon]) => (
          <NavLink key={path} to={path} onClick={() => {
            if (path === "/evaluation") setCurrentEvaluationId(null);
            close?.();
          }}><Icon size={18} />{label}</NavLink>
        ))}
      </nav>
      <div className="prep-nav-bottom">
        <label>Interviewer persona
          <select value={activePersona} onChange={event => setActivePersona(event.target.value as typeof activePersona)}>
            <option value="Coach">Coach · Supportive</option>
            <option value="Nitpicker">Nitpicker · Detail</option>
            <option value="Interrupter">Interrupter · Pivots</option>
            <option value="Silent">Silent · Evaluator</option>
          </select>
        </label>
        <button className="prep-profile" onClick={() => { navigate("/pricing"); close?.(); }}>
          <span>{user.name.slice(0, 1).toUpperCase()}</span>
          <strong>{user.name}<small>{user.subscriptionTier || "Free"} plan · View plans</small></strong>
        </button>
      </div>
    </aside>
  );
}
