import { useApp } from "../../../store/AppContext";
import React, { useState } from 'react';
import type { Resource } from '../types';
import { ResourceCard } from './ResourceCard';
import { AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface Props {
  resources: Resource[];
}

export const ResourceExplorer: React.FC<Props> = ({ resources }) => {
  const [activeTab, setActiveTab] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState<number>(10);

  const { user } = useApp();
  const storageKey = "prep:saved:" + user.email;
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  });
  const toggle = (id: string) => {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    localStorage.setItem(storageKey, JSON.stringify(next));
    setSaved(next);
  };
  const search = query.trim().toLowerCase();
  const tabs = ['All', 'Saved', 'Articles', 'Practice', 'Videos', 'Courses', 'Cheatsheets', 'Books', 'Roadmaps'];

  const filteredResources = resources.filter(res => {
    if (search && ![res.title, res.description, res.sourceName, ...res.tags].join(' ').toLowerCase().includes(search)) return false;
    if (activeTab === 'Saved') return saved.includes(res.id);
    if (activeTab === 'All') return true;
    if (activeTab === 'Articles') return res.type === 'Article';
    if (activeTab === 'Practice') return res.type === 'Practice' || res.type === 'Repository';
    if (activeTab === 'Videos') return res.type === 'Video';
    if (activeTab === 'Courses') return res.type === 'Course';
    if (activeTab === 'Cheatsheets') return res.type === 'Cheatsheet';
    if (activeTab === 'Books') return res.type === 'Book';
    if (activeTab === 'Roadmaps') return res.type === 'Roadmap';
    return true;
  });

  const displayedResources = filteredResources.slice(0, visibleCount);

  return (
    <div className="flex flex-col gap-6">
      <input type="search" aria-label="Search resources" placeholder="Search topics, titles or sources" className="p-3 rounded-xl border border-surface-border bg-transparent" value={query} onChange={event => { setQuery(event.target.value); setVisibleCount(10); }} />
      <div className="flex items-center justify-between border-b border-surface-border pb-2">
        <div className="flex flex-wrap items-center gap-1 pb-2">
          {tabs.map(tab => (
            <button
              key={tab} aria-pressed={activeTab === tab}
              onClick={() => { setActiveTab(tab); setVisibleCount(10); }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab 
                  ? 'bg-white/10 text-white border border-white/20' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {!filteredResources.length && <p role="status">No matching resources. Try another filter or search.</p>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {displayedResources.map((res, index) => (
            <ResourceCard key={res.id} resource={res} index={index} saved={saved.includes(res.id)} toggle={() => toggle(res.id)} />
          ))}
        </AnimatePresence>
      </div>

      {visibleCount < filteredResources.length && (
        <div className="flex justify-center mt-4">
          <button 
            onClick={() => setVisibleCount(prev => prev + 10)}
            className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white bg-[#16161A] hover:bg-[#1A1A24] border border-surface-border px-6 py-2.5 rounded-xl transition-colors"
          >
            Show More Resources <ChevronDown size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
