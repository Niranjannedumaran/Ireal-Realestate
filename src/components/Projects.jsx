import { useState, useEffect, useRef } from 'react';
import { PROJECTS } from '../data/projects';
import ProjectCard from './ProjectCard';
import { observeRevealItems } from '../hooks/useAnimations';

export default function Projects({ onModalOpen }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch]   = useState('');
  const gridRef = useRef(null);

  const filtered = PROJECTS.filter(p => {
    if (filter !== 'all' && p.projectStatus !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q);
    }
    return true;
  });

  // Re-observe cards whenever the filtered list changes
  useEffect(() => {
    if (!gridRef.current) return;
    // small delay so React has painted the new cards
    requestAnimationFrame(() => observeRevealItems(gridRef.current));
  }, [filter, search]);

  return (
    <section id="projects" className="py-24 px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">
      <div className="max-w-3xl mb-10">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">SVR IREAL CITY Projects</span>
        <h2 className="text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-4">Our Projects</h2>
        <p className="text-stone-600 text-base md:text-lg">
          Browse SVR IREAL CITY's completed and ongoing residential projects. All plots are DTCP approved with clear titles.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl md:rounded-3xl p-6 shadow-sm border border-stone-200/90 mb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-200 mb-6">
          {/* Status tabs */}
          <div className="flex items-center gap-2 bg-stone-100 p-1.5 rounded-full" role="tablist">
            {[
              { key: 'all',       label: 'All Projects' },
              { key: 'completed', label: '✓ Completed (8)' },
              { key: 'ongoing',   label: '⏳ Ongoing (6)' },
            ].map(tab => (
              <button key={tab.key} type="button"
                      role="tab" aria-selected={filter === tab.key}
                      onClick={() => setFilter(tab.key)}
                      className={`px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                        filter === tab.key ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
                      }`}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <input type="text" placeholder="Search projects..."
                   value={search} onChange={e => setSearch(e.target.value)}
                   className="bg-stone-50 border border-stone-300 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500 w-64 transition-colors" />
            <svg className="w-4 h-4 text-stone-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" strokeWidth={2} />
              <path d="M21 21l-4.35-4.35" strokeWidth={2} strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <p className="text-xs text-stone-500 mb-6">
          {filtered.length} project{filtered.length !== 1 ? 's' : ''} found
        </p>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-stone-500">
            <p className="text-lg font-serif-display mb-2">No projects found</p>
            <p className="text-sm">Try adjusting your filter or search.</p>
          </div>
        ) : (
          <div ref={gridRef}
               className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 md:gap-8">
            {filtered.map(p => (
              <ProjectCard key={p.id} project={p} onDetails={onModalOpen} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
