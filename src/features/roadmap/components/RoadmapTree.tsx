import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../../store/AppContext";
import { Button } from "../../../components/ui/Button";
import { CheckCircle2, Play, BookOpen, Sparkles, Network } from "lucide-react";

export const RoadmapTree: React.FC = () => {
  const navigate = useNavigate();
  const { history, prepGuidesCache, isGeneratingGuide, updatePrepGuideProgress } = useApp() as any;
  const hasHRHistory = history?.some((h: any) => ["Behavioral", "HR"].includes(h.type || h.interviewType));
  const hasTechHistory = history?.some((h: any) => ["Technical", "DSA", "System Design"].includes(h.type || h.interviewType));

  const hrSteps = prepGuidesCache?.Behavioral?.steps || [];
  const techSteps = prepGuidesCache?.Technical?.steps || [];
  
  const loadingHr = isGeneratingGuide?.Behavioral || false;
  const loadingTech = isGeneratingGuide?.Technical || false;

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto px-4 py-6 text-left">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* HR Round Column */}
        <div className="new-card w-full p-6 bg-[rgba(255,255,255,0.02)] border border-[var(--surface-border-new)] shadow-xl h-full flex flex-col">
          <div className="flex flex-col mb-6 gap-2 border-b border-surface-border pb-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-200 flex items-center gap-2">
                <Network size={20} className="text-[var(--accent-primary)]" /> HR / Behavioral Round
              </h3>
              {hrSteps.length > 0 && (
                <span className="text-xs font-bold text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 px-2 py-1 rounded">
                  {Math.round(((prepGuidesCache?.Behavioral?.completedIndices?.length || 0) / hrSteps.length) * 100)}% Completed
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400">10-Step Preparation Guide</p>
          </div>
          
          <div className="flex-grow flex flex-col justify-center">
            {!hasHRHistory ? (
              <div className="text-center space-y-4 py-8">
                <div className="w-16 h-16 mx-auto bg-white/5 rounded-full flex items-center justify-center">
                  <BookOpen className="text-gray-500" size={28} />
                </div>
                <p className="text-gray-400 text-sm font-mono">No Behavioral interviews found.</p>
                <p className="text-gray-500 text-xs">Complete an HR round to unlock your personalized 10-step AI guide.</p>
                <Button onClick={() => navigate("/practice")} variant="primary" className="mt-4 px-6 text-xs uppercase tracking-widest font-bold">
                  Go To Interviews <Play size={12} className="ml-2 inline" />
                </Button>
              </div>
            ) : loadingHr ? (
              <div className="text-center text-gray-500 text-sm py-12 animate-pulse">Generating your personalized HR prep guide...</div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {hrSteps.map((step: any, idx: number) => {
                  const isCompleted = prepGuidesCache?.Behavioral?.completedIndices?.includes(idx);
                  return (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                      <div 
                        className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 cursor-pointer border transition-colors ${isCompleted ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white' : 'bg-transparent border-gray-500 text-transparent hover:border-[var(--accent-primary)]'}`}
                        onClick={() => {
                          const current = prepGuidesCache?.Behavioral?.completedIndices || [];
                          const next = isCompleted ? current.filter((i: number) => i !== idx) : [...current, idx];
                          updatePrepGuideProgress("Behavioral", next);
                        }}
                      >
                        <CheckCircle2 size={14} className={isCompleted ? "opacity-100" : "opacity-0"} />
                      </div>
                      <div>
                        <h4 className={`text-xs font-semibold ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-200'}`}>Step {idx + 1}</h4>
                        <p className={`text-[11px] leading-relaxed mt-0.5 ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-400'}`}>{step}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Tech Round Column */}
        <div className="new-card w-full p-6 bg-[rgba(255,255,255,0.02)] border border-[var(--surface-border-new)] shadow-xl h-full flex flex-col">
          <div className="flex flex-col mb-6 gap-2 border-b border-surface-border pb-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-200 flex items-center gap-2">
                <Sparkles size={20} className="text-emerald-400" /> Technical Round
              </h3>
              {techSteps.length > 0 && (
                <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">
                  {Math.round(((prepGuidesCache?.Technical?.completedIndices?.length || 0) / techSteps.length) * 100)}% Completed
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400">10-Step Preparation Guide</p>
          </div>
          
          <div className="flex-grow flex flex-col justify-center">
            {!hasTechHistory ? (
              <div className="text-center space-y-4 py-8">
                <div className="w-16 h-16 mx-auto bg-white/5 rounded-full flex items-center justify-center">
                  <BookOpen className="text-gray-500" size={28} />
                </div>
                <p className="text-gray-400 text-sm font-mono">No Technical interviews found.</p>
                <p className="text-gray-500 text-xs">Complete a Tech round to unlock your personalized 10-step AI guide.</p>
                <Button onClick={() => navigate("/practice")} variant="primary" className="mt-4 px-6 text-xs uppercase tracking-widest font-bold">
                  Go To Interviews <Play size={12} className="ml-2 inline" />
                </Button>
              </div>
            ) : loadingTech ? (
              <div className="text-center text-gray-500 text-sm py-12 animate-pulse">Generating your personalized Technical prep guide...</div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {techSteps.map((step: any, idx: number) => {
                  const isCompleted = prepGuidesCache?.Technical?.completedIndices?.includes(idx);
                  return (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                      <div 
                        className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 cursor-pointer border transition-colors ${isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-transparent border-gray-500 text-transparent hover:border-emerald-500'}`}
                        onClick={() => {
                          const current = prepGuidesCache?.Technical?.completedIndices || [];
                          const next = isCompleted ? current.filter((i: number) => i !== idx) : [...current, idx];
                          updatePrepGuideProgress("Technical", next);
                        }}
                      >
                        <CheckCircle2 size={14} className={isCompleted ? "opacity-100" : "opacity-0"} />
                      </div>
                      <div>
                        <h4 className={`text-xs font-semibold ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-200'}`}>Step {idx + 1}</h4>
                        <p className={`text-[11px] leading-relaxed mt-0.5 ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-400'}`}>{step}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
