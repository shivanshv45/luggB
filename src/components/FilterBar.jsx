import React, { useState } from 'react';

const CATEGORIES = [
  { value: 'all', label: 'All Sizes' },
  { value: 'cabin', label: 'Cabin' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'set', label: 'Sets' },
];

const SORT_OPTIONS = [
  { value: 'name', label: 'Name' },
  { value: 'price', label: 'Price' },
  { value: 'rating', label: 'Rating' },
  { value: 'sentiment', label: 'Sentiment' },
  { value: 'reviews', label: 'Reviews' },
  { value: 'discount', label: 'Discount %' },
];

export default function FilterBar({ filters, onChange, brands }) {
  const [expanded, setExpanded] = useState(false);

  const toggleBrand = (name) => {
    const current = filters.brands;
    if (current.includes(name)) {
      if (current.length > 1) {
        onChange({ ...filters, brands: current.filter(b => b !== name) });
      }
    } else {
      onChange({ ...filters, brands: [...current, name] });
    }
  };

  const selectAllBrands = () => {
    onChange({ ...filters, brands: brands.map(b => b.name) });
  };

  const activeFilterCount = [
    filters.brands.length < brands.length,
    filters.priceRange[0] > 0 || filters.priceRange[1] < 15000,
    filters.minRating > 0,
    filters.category !== 'all',
    filters.sentimentRange[0] > 0 || filters.sentimentRange[1] < 100,
  ].filter(Boolean).length;

  return (
    <div className="border-b border-obsidian-800 bg-[#060606]/50 animate-fade-in">
      <div className="max-w-[1440px] mx-auto px-6">
        <div className="h-12 flex items-center gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-1">
            {brands.map(brand => (
              <button
                key={brand.name}
                onClick={() => toggleBrand(brand.name)}
                className={`chip whitespace-nowrap ${
                  filters.brands.includes(brand.name) ? 'chip-active' : 'chip-inactive'
                }`}
              >
                {brand.name}
              </button>
            ))}
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className={`chip whitespace-nowrap ${expanded ? 'bg-obsidian-800 text-white border-obsidian-700' : 'chip-inactive'}`}
          >
            [ PARAMETERS ]
            {activeFilterCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-sm bg-white/10 text-white text-[9px] font-mono leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {expanded && (
          <div className="pb-6 pt-2 grid grid-cols-2 md:grid-cols-4 gap-8 animate-fade-in">
            <div>
              <label className="stat-label mb-2 block text-[#737373]">Price Range (INR)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={filters.priceRange[0]}
                  onChange={e => onChange({ ...filters, priceRange: [Number(e.target.value), filters.priceRange[1]] })}
                  className="w-full bg-transparent border-b border-obsidian-700 px-1 py-1.5 text-[11px] font-mono text-[#D4D4D4] focus:border-sand-500/50 outline-none transition-colors"
                  placeholder="Min"
                />
                <span className="text-[#737373] text-[9px]">—</span>
                <input
                  type="number"
                  value={filters.priceRange[1]}
                  onChange={e => onChange({ ...filters, priceRange: [filters.priceRange[0], Number(e.target.value)] })}
                  className="w-full bg-transparent border-b border-obsidian-700 px-1 py-1.5 text-[11px] font-mono text-[#D4D4D4] focus:border-sand-500/50 outline-none transition-colors"
                  placeholder="Max"
                />
              </div>
            </div>

            <div>
              <label className="stat-label mb-2 block text-[#737373]">Min Rating</label>
              <input
                type="range"
                min="0" max="5" step="0.5"
                value={filters.minRating}
                onChange={e => onChange({ ...filters, minRating: Number(e.target.value) })}
                className="w-full mt-2"
              />
              <div className="flex justify-between mt-2">
                <span className="text-[9px] font-mono text-[#737373]">Any</span>
                <span className="text-[9px] font-mono text-white">{filters.minRating > 0 ? `${filters.minRating}★+` : 'All'}</span>
              </div>
            </div>

            <div>
              <label className="stat-label mb-2 block text-[#737373]">Category</label>
              <select
                value={filters.category}
                onChange={e => onChange({ ...filters, category: e.target.value })}
                className="w-full bg-transparent border-b border-obsidian-700 px-1 py-1.5 text-[11px] font-mono text-[#D4D4D4] focus:border-sand-500/50 outline-none appearance-none rounded-none transition-colors"
              >
                {CATEGORIES.map(c => (
                  <option key={c.value} value={c.value} className="bg-obsidian-900 text-[#D4D4D4]">{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="stat-label mb-2 block text-[#737373]">Sort Orientation</label>
              <div className="flex gap-2">
                <select
                  value={filters.sortBy}
                  onChange={e => onChange({ ...filters, sortBy: e.target.value })}
                  className="flex-1 bg-transparent border-b border-obsidian-700 px-1 py-1.5 text-[11px] font-mono text-[#D4D4D4] focus:border-sand-500/50 outline-none appearance-none rounded-none transition-colors"
                >
                  {SORT_OPTIONS.map(s => (
                    <option key={s.value} value={s.value} className="bg-obsidian-900 text-[#D4D4D4]">{s.label}</option>
                  ))}
                </select>
                <button
                  onClick={() => onChange({ ...filters, sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc' })}
                  className="px-2 text-[9px] font-mono border-b border-obsidian-700 text-[#A3A3A3] hover:text-white transition-colors"
                >
                  {filters.sortDir === 'asc' ? 'ASC' : 'DESC'}
                </button>
              </div>
            </div>

            <div className="col-span-full flex justify-end">
              <button
                onClick={() => {
                  selectAllBrands();
                  onChange({
                    ...filters,
                    brands: brands.map(b => b.name),
                    priceRange: [0, 15000],
                    minRating: 0,
                    category: 'all',
                    sentimentRange: [0, 100],
                    sortBy: 'name',
                    sortDir: 'asc',
                  });
                }}
                className="text-[9px] font-mono tracking-widest text-[#737373] hover:text-[#D4D4D4] transition-colors uppercase pt-2"
              >
                [ RESET ALL ]
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
