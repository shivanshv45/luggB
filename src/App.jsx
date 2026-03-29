import React, { useState, useMemo, useEffect, useRef } from 'react';
import anime from 'animejs';
import dataset from './data/dataset.json';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import DashboardOverview from './components/DashboardOverview';
import BrandComparison from './components/BrandComparison';
import ProductDrilldown from './components/ProductDrilldown';
import AgentInsights from './components/AgentInsights';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'compare', label: 'Brand Wars' },
  { id: 'products', label: 'Product Intel' },
  { id: 'insights', label: 'Agent Insights' },
];

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState({
    brands: dataset.brands.map(b => b.name),
    priceRange: [0, 15000],
    minRating: 0,
    category: 'all',
    sentimentRange: [0, 100],
    sortBy: 'name',
    sortDir: 'asc',
  });
  const mainRef = useRef(null);

  useEffect(() => {
    anime({
      targets: '.animate-fade-in',
      opacity: [0, 1],
      delay: anime.stagger(100, { start: 100 }),
      easing: 'easeOutSine',
      duration: 800,
    });
  }, []);

  useEffect(() => {
    if (mainRef.current) {
      anime({
        targets: mainRef.current,
        opacity: [0, 1],
        easing: 'easeOutSine',
        duration: 500,
      });
    }
  }, [activeTab]);

  const filteredData = useMemo(() => {
    const filtered = {
      ...dataset,
      brands: dataset.brands
        .filter(b => filters.brands.includes(b.name))
        .map(brand => ({
          ...brand,
          products: brand.products.filter(p => {
            if (p.price < filters.priceRange[0] || p.price > filters.priceRange[1]) return false;
            if (p.rating < filters.minRating) return false;
            if (filters.category !== 'all' && p.category !== filters.category) return false;
            if (p.sentiment.overall < filters.sentimentRange[0] || p.sentiment.overall > filters.sentimentRange[1]) return false;
            return true;
          }),
        }))
        .filter(b => b.products.length > 0),
    };

    for (const brand of filtered.brands) {
      brand.products.sort((a, b) => {
        const dir = filters.sortDir === 'asc' ? 1 : -1;
        switch (filters.sortBy) {
          case 'price': return (a.price - b.price) * dir;
          case 'rating': return (a.rating - b.rating) * dir;
          case 'sentiment': return (a.sentiment.overall - b.sentiment.overall) * dir;
          case 'reviews': return (a.review_count - b.review_count) * dir;
          case 'discount': return (a.discount_pct - b.discount_pct) * dir;
          default: return a.title.localeCompare(b.title) * dir;
        }
      });
    }

    return filtered;
  }, [filters]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        tabs={TABS} 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        metadata={dataset.metadata} 
      />

      {activeTab !== 'insights' && (
        <FilterBar 
          filters={filters} 
          onChange={setFilters} 
          brands={dataset.brands} 
        />
      )}

      <main ref={mainRef} className="flex-1 max-w-[1440px] w-full mx-auto px-6 pb-20 pt-10">
        {activeTab === 'overview' && <DashboardOverview data={filteredData} fullData={dataset} />}
        {activeTab === 'compare' && <BrandComparison data={filteredData} />}
        {activeTab === 'products' && <ProductDrilldown data={filteredData} filters={filters} onFilterChange={setFilters} />}
        {activeTab === 'insights' && <AgentInsights data={dataset} />}
      </main>

      {}
      <footer className="border-t border-obsidian-800 py-6 mt-auto">
        <div className="max-w-[1440px] mx-auto px-6 flex items-center justify-between">
          <span className="font-mono text-[9px] text-[#A3A3A3] uppercase tracking-[0.2em]">
            luggB Intelligence • {dataset.metadata.total_products} products • {dataset.metadata.total_reviews_analyzed.toLocaleString()} reviews
          </span>
          <span className="font-mono text-[9px] text-obsidian-400 uppercase tracking-[0.2em]">
            Pipeline: {dataset.metadata.pipeline}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
