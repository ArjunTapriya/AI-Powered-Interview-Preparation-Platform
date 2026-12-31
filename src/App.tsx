import { apiFetch } from "./utils/apiFetch";
import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AppProvider, useApp } from "./store/AppContext";
import { Sidebar } from "./components/Sidebar";
import { TopHeader } from "./components/TopHeader";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LandingPage } from "./components/LandingPage";
const AuthLayout = React.lazy(() => import("./features/auth/components/AuthLayout").then(module => ({ default: module.AuthLayout })));
const OnboardingFlow = React.lazy(() => import("./features/auth/components/OnboardingFlow").then(module => ({ default: module.OnboardingFlow })));
const DashboardHome = React.lazy(() => import("./features/dashboard/components/DashboardHome").then(module => ({ default: module.DashboardHome })));
const PracticeWorkspace = React.lazy(() => import("./features/workspace/components/PracticeWorkspace").then(module => ({ default: module.PracticeWorkspace })));
const EvaluationReport = React.lazy(() => import("./features/evaluation/components/EvaluationReport").then(module => ({ default: module.EvaluationReport })));
const RoadmapTree = React.lazy(() => import("./features/roadmap/components/RoadmapTree").then(module => ({ default: module.RoadmapTree })));
const InterviewPractice = React.lazy(() => import("./features/interview/components/InterviewPractice").then(module => ({ default: module.InterviewPractice })));
const ResumeUpload = React.lazy(() => import("./features/resume/components/ResumeUpload").then(module => ({ default: module.ResumeUpload })));
const AIFeedback = React.lazy(() => import("./features/ai-feedback/components/AIFeedback").then(module => ({ default: module.AIFeedback })));
const NotesResources = React.lazy(() => import("./features/notes/components/NotesResources").then(module => ({ default: module.NotesResources })));
const PricingPage = React.lazy(() => import("./features/subscription/components/PricingPage").then(module => ({ default: module.PricingPage })));
const QuestionSeriesPage = React.lazy(() => import("./features/dashboard/components/QuestionSeriesPage").then(module => ({ default: module.QuestionSeriesPage })));

/* ── Global grain overlay (cosmetic film-grain texture) ── */
const GrainOverlay: React.FC = () => (
  <div className="page-grain" aria-hidden="true" />
);

const AppContent: React.FC = () => {
  const location = useLocation();
  const { themeMode, themeAccent } = useApp();
  const scroll = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => { scroll.current?.scrollTo(0, 0); }, [location.pathname]);
  const isPublicRoute = ["/", "/auth", "/onboarding"].includes(location.pathname);

  React.useEffect(() => {
    const root = document.documentElement;
    if (themeMode === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
    root.setAttribute("data-theme", themeAccent || "orange");
  }, [themeMode, themeAccent]);

  if (isPublicRoute) {
    return (
      <div className="min-h-screen bg-background text-gray-100 flex flex-col font-sans">
        <GrainOverlay />

        <main className="flex-grow">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="h-full"
            >
              <React.Suspense fallback={<div role="status" className="p-8 text-center">Loading...</div>}>
                <Routes location={location}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/auth" element={<AuthLayout />} />
                  <Route element={<ProtectedRoute />}>
                    <Route path="/onboarding" element={<OnboardingFlow />} />
                  </Route>
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </React.Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    );
  }

  return (
    <div className="prep-shell flex h-screen bg-background text-gray-100 font-sans overflow-hidden">
      <GrainOverlay />

      <Sidebar />
      <div ref={scroll} className="prep-scroll min-w-0 flex-1 flex flex-col overflow-y-auto custom-scrollbar-new">
        <TopHeader />
        <main data-screen={location.pathname.split("/")[1]} className="prep-content flex-1 px-8 pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-full flex flex-col"
            >
              <React.Suspense fallback={<div role="status" className="p-8 text-center">Loading...</div>}>
                <Routes location={location}>
                  <Route element={<ProtectedRoute />}>
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/dashboard" element={<DashboardHome />} />
                    <Route path="/workspace" element={<PracticeWorkspace />} />
                    <Route path="/evaluation" element={<EvaluationReport />} />
                    <Route path="/roadmap" element={<RoadmapTree />} />
                    <Route path="/interview-practice" element={<InterviewPractice />} />
                    <Route path="/ai-feedback" element={<AIFeedback />} />
                    <Route path="/notes" element={<NotesResources />} />
                    <Route path="/resume" element={<ResumeUpload />} />
                    <Route path="/series/:seriesId" element={<QuestionSeriesPage />} />
                  </Route>
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </React.Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

// Never render a saved profile or start background queries before the server verifies it.
async function restoreSession(signal: AbortSignal) {
  if (localStorage.getItem("interview_prep_token")) {
    const response = await apiFetch("/users/me", { signal });
    if (signal.aborted) return;
    if (response.ok) {
      const { data } = await response.json();
      if (!data?.user?.isLoggedIn) throw new Error("Profile unavailable");
      localStorage.setItem("interview_prep_user", JSON.stringify(data.user));
      return;
    }
    if (![401, 403, 404].includes(response.status)) throw new Error("Session unavailable");
  }
  for (const field of ["token", "user", "history", "streak", "eval_id", "active_challenge", "roadmap_nodes"]) {
    localStorage.removeItem("interview_prep_" + field);
  }
}

export default function App() {
  const [status, setStatus] = React.useState<"checking" | "ready" | "error">("checking");
  React.useEffect(() => {
    if (status !== "checking") return;
    const controller = new AbortController();
    restoreSession(controller.signal).then(
      () => { if (!controller.signal.aborted) setStatus("ready"); },
      () => { if (!controller.signal.aborted) setStatus("error"); },
    );
    return () => controller.abort();
  }, [status]);

  if (status === "checking") return <main role="status">Checking session...</main>;
  if (status === "error") return (
    <main role="alert" className="p-8 text-center">
      Could not verify your session. <button className="underline" onClick={() => setStatus("checking")}>Retry</button>
    </main>
  );
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
