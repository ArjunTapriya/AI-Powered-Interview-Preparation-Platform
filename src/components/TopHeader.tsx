import { useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Flame, Menu, Moon, Settings, Sun, X } from "lucide-react";
import { useApp } from "../store/AppContext";
import { useQuestionSets } from "../hooks/useQuestionSets";
import { apiFetch } from "../utils/apiFetch";
import { Sidebar } from "./Sidebar";

const titles: Record<string, string> = {
  dashboard: "Dashboard", roadmap: "Roadmap", "interview-practice": "Mock Interviews",
  resume: "Resume Intelligence", series: "Question Series", "ai-feedback": "AI Feedback",
  notes: "Notes & Resources", evaluation: "Reports", workspace: "Practice Room", pricing: "Plans",
};

export function TopHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const client = useQueryClient();
  const menu = useRef<HTMLDialogElement>(null);
  const settings = useRef<HTMLDialogElement>(null);
  const { user, accessToken, streak, activeChallenge, themeMode, setThemeMode, themeAccent,
    setThemeAccent, resetProgress, history, setCurrentEvaluationId } = useApp();
  const { data: sets } = useQuestionSets(pathname === "/workspace");
  const series = pathname === "/workspace" && activeChallenge && [1, 2, 3].find(
    number => sets?.[`set${number}`]?.some((q: { id: string }) => q.id === activeChallenge.id)
  );
  const signOut = async () => {
    settings.current?.close();
    try {
      await apiFetch("/auth/logout", { method: "POST", signal: AbortSignal.timeout(5000) });
    } catch {
      // Local sign-out must also work offline.
    } finally {
      client.clear();
      resetProgress();
      navigate("/auth", { replace: true });
    }
  };

  return (
    <header className="prep-header">
      <button className="prep-menu" aria-label="Open navigation" onClick={() => menu.current?.showModal()}><Menu /></button>
      {series ? <button onClick={() => navigate(`/series/${series}`)}><ArrowLeft size={18} />Series {series}</button>
        : <h1>{titles[pathname.split("/")[1]]}</h1>}
      <div className="prep-actions">
        <span title="Daily practice streak"><Flame size={17} />{streak}d</span>
        <button aria-label="Toggle color mode" onClick={() => setThemeMode(themeMode === "dark" ? "light" : "dark")}>
          {themeMode === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <button aria-label="Settings" onClick={() => settings.current?.showModal()}><Settings size={19} /></button>
      </div>
      <dialog className="prep-drawer" aria-label="Navigation" ref={menu} onClick={event => {
        if (event.target === event.currentTarget) menu.current?.close();
      }}><Sidebar close={() => menu.current?.close()} /></dialog>
      <dialog className="prep-settings" aria-label="Settings" ref={settings}>
        <div className="prep-brand">Settings<button aria-label="Close settings" onClick={() => settings.current?.close()}><X /></button></div>
        <p>{user.email}</p>
        <label>Accent color
          <select value={themeAccent} onChange={event => setThemeAccent(event.target.value as typeof themeAccent)}>
            {["cyan", "orange", "coral", "amber", "rust", "sunset", "blue", "purple", "emerald", "rose"].map(color =>
              <option key={color} value={color}>{color}</option>)}
          </select>
        </label>
        <button onClick={() => { settings.current?.close(); navigate("/pricing"); }}>View plans</button>
        {history[0] && <button onClick={() => {
          settings.current?.close(); setCurrentEvaluationId(history[0].id); navigate("/evaluation");
        }}>Latest report · {history[0].overallScore}%</button>}
        {accessToken && <button className="prep-logout" onClick={signOut}>Sign out</button>}
      </dialog>
    </header>
  );
}
