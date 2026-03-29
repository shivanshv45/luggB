import React from 'react';

export default function Header({ tabs, activeTab, onTabChange, metadata }) {
  return (
    <header className="sticky top-0 z-50 border-b border-obsidian-800 bg-[#060606]/80 backdrop-blur-md animate-fade-in">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-baseline gap-4">
          <span className="text-2xl font-display font-medium text-white tracking-tight">
            luggB
          </span>

        </div>

        <nav className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative px-4 py-5 text-[10px] font-mono uppercase tracking-[0.15em] transition-colors duration-300 ${activeTab === tab.id
                  ? 'text-white'
                  : 'text-[#A3A3A3] hover:text-white'
                  }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-sand-500" />
                )}
              </button>
            ))}
          </div>
        </nav>

        <div className="hidden md:flex items-center gap-6 text-[9px] font-mono text-[#A3A3A3] uppercase tracking-[0.2em]">
          <span>{metadata.total_brands} LABELS</span>
          <span className="w-px h-3 bg-obsidian-700" />
          <span>{metadata.total_products} SKUS</span>
        </div>
      </div>
    </header>
  );
}
