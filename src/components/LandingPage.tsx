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
  return <InterviewHome signedIn={Boolean(useApp().accessToken)} />;
}

export function InterviewHome({ signedIn = false }) {
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState(false);
  const current = examples[index];
  const destination = signedIn ? "/dashboard" : "/auth";
  return (
    <div className="welcome">
      <nav aria-label="Welcome">
        <div className="prep-brand"><BrainCircuit />Interview Prep</div>
        <Link to={signedIn ? "/dashboard" : "/auth"}>{signedIn ? "Dashboard" : "Sign in"} <ArrowRight size={16} /></Link>
      </nav>
      <section className="welcome-hero">
        <div>
          <p className="welcome-tag"><Sparkles size={16} /> AI interview preparation</p>
          <h1>Think out loud.<br /><em>Interview better.</em></h1>
          <p>Try a coding, system design or behavioral interview question. Explain your answer out loud, then use the hint to check your reasoning.</p>
          <Link className="prep-cta" to={destination}>{signedIn ? "Open dashboard" : "Sign in to practice"} <ArrowRight size={18} /></Link>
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
      <section aria-label="Private workspace features" className="welcome-features">
        <div><Mic /><h3>Explain your thinking</h3><p>Practice spoken answers in a mock interview tailored to your résumé.</p></div>
        <div><PenTool /><h3>Sketch your solution</h3><p>Move between the code editor and whiteboard as you work through a problem.</p></div>
        <div><Timer /><h3>Practice under pressure</h3><p>Choose a time limit and interviewer style, then review your session report.</p></div>
      </section>
      <section className="prep-guide" aria-labelledby="guide-title">
        <h2 id="guide-title">Interview preparation for software engineers</h2>
        <p>Give yourself 15 minutes. Pick one question above, spend ten minutes answering it without a hint, then use the last five to review your approach.</p>
        <details>
          <summary>How should I explain a coding solution?</summary>
          <p>Start with the simplest correct approach. For the matching pair question, compare every pair, then explain why a map of previous values saves time. Test your solution with two identical numbers and make sure you never use the same index twice.</p>
        </details>
        <details>
          <summary>Where do I start in a system design interview?</summary>
          <p>Ask how often people create links compared with how often they open them. Sketch one redirect from browser to storage. Now explain what happens when a popular link expires while it is still cached.</p>
        </details>
        <details>
          <summary>How do I structure a behavioral interview answer?</summary>
          <p>Use STAR: situation, task, action and result. For a disagreement, describe the decision you faced, the evidence you gathered and what changed. Separate your own contribution from the team's work.</p>
        </details>
        <p>Sample questions and hints are public. Personalized mock interviews, AI feedback and saved reports are available in the private workspace only.</p>
      </section>
    </div>
  );
}
