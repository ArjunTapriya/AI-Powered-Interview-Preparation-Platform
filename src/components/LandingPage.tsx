import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BrainCircuit, Code2, Mic, PenTool, Timer, Sparkles } from "lucide-react";
import { useApp } from "../store/AppContext";

const examples = [
  { label: "Coding", icon: Code2, title: "Find a matching pair", question: "Given a list of numbers and a target, how would you find two values that add up to the target?", example: "[2, 7, 11, 15]   →   target 9", hint: "As you scan the list, store the numbers you’ve seen. What complement would you look for next?" },
  { label: "System design", icon: PenTool, title: "Design a short link", question: "How would you build a URL shortener that can handle a surge of visitors to a popular link?", example: "Browser  →  API  →  Storage", hint: "Start with the read path. Which lookup could you cache, and when would you invalidate it?" },
  { label: "Behavioral", icon: Mic, title: "Disagreeing with a teammate", question: "Tell me about a technical decision you disagreed with. How did you and your teammate reach a decision?", example: "Situation  →  Action  →  Result", hint: "Explain the trade-off, what you personally did, and how you knew whether the decision worked." },
];

export function LandingPage() {
  const { accessToken } = useApp();
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState(false);
  const current = examples[index];
  const destination = accessToken ? "/dashboard" : "/auth?mode=signup";
  return (
    <div className="welcome">
      <nav aria-label="Welcome">
        <div className="prep-brand"><BrainCircuit />Interview Prep</div>
        <Link to={accessToken ? "/dashboard" : "/auth"}>{accessToken ? "Dashboard" : "Sign in"} <ArrowRight size={16} /></Link>
      </nav>
      <section className="welcome-hero">
        <div>
          <p className="welcome-tag"><Sparkles size={16} /> AI interview practice</p>
          <h1>Think out loud.<br /><em>Interview better.</em></h1>
          <p>Practice coding, system design and behavioral interviews. Get feedback on your answers and see what to work on next.</p>
          <Link className="prep-cta" to={destination}>{accessToken ? "Open dashboard" : "Start preparing"} <ArrowRight size={18} /></Link>
        </div>
        <article className="practice-example" aria-label="Sample interview">
          <div className="example-tabs">
            {examples.map(({ label, icon: Icon }, i) => (
              <button key={label} aria-pressed={index === i} onClick={() => { setIndex(i); setHint(false); }}><Icon size={15} />{label}</button>
            ))}
          </div>
          <section aria-live="polite">
            <small>Sample question · 0{index + 1} / 03</small>
            <h2>{current.title}</h2>
            <p>{current.question}</p>
            <code>{current.example}</code>
            <button aria-expanded={hint} onClick={() => setHint(!hint)}><Sparkles size={16} />{hint ? "Hide hint" : "Show a hint"}</button>
            {hint && <p>{current.hint}</p>}
          </section>
        </article>
      </section>
      <section className="welcome-features">
        <div><Mic /><h3>Explain your thinking</h3><p>Practice spoken answers in a mock interview tailored to your résumé.</p></div>
        <div><PenTool /><h3>Sketch your solution</h3><p>Move between the code editor and whiteboard as you work through a problem.</p></div>
        <div><Timer /><h3>Practice under pressure</h3><p>Choose a time limit and interviewer style, then review your session report.</p></div>
      </section>
    </div>
  );
}
