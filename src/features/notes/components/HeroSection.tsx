import { BookMarked, Library } from "lucide-react";
import { mockDSANotes, mockResources } from "../data/mockData";

export function HeroSection() {
  return (
    <section className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-gray-400">Find a topic, save useful links and revisit them on this device.</p>
      <div className="flex gap-5 text-sm text-gray-300">
        <span className="flex items-center gap-2"><Library size={16} />{mockResources.length} resources</span>
        <span className="flex items-center gap-2"><BookMarked size={16} />{mockDSANotes.length} notes</span>
      </div>
    </section>
  );
}
