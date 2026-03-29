import React, { useState } from 'react';
import Plot from 'react-plotly.js';

const CHART_LAYOUT_BASE = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(0,0,0,0)',
  font: { family: 'DM Sans, sans-serif', color: '#A3A3A3', size: 10 },
  margin: { t: 10, l: 30, r: 10, b: 10 },
};

const ASPECT_LABELS = {
  wheels: 'WHEELS',
  handle: 'HANDLE',
  zipper: 'ZIPPER',
  material: 'MATERIAL',
  durability: 'DURABILITY',
  size: 'SIZE',
};

function SentimentBar({ value, label }) {
  const intensity = value > 60 ? '#00FFA3' : value > 40 ? '#FFD600' : '#FF3366';
  return (
    <div className="flex items-center gap-4 group">
      <span className="text-[9px] font-mono text-[#737373] tracking-widest w-24 shrink-0">{label}</span>
      <div className="flex-1 h-[2px] bg-[#111111]">
        <div
          className="h-full transition-all duration-700 ease-out"
          style={{ width: `${value}%`, backgroundColor: intensity }}
        />
      </div>
      <span className="text-[9px] font-mono text-[#A3A3A3] w-6 text-right group-hover:text-white transition-colors">{value}</span>
    </div>
  );
}

export default function ProductDrilldown({ data, filters, onFilterChange }) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const allProducts = data.brands.flatMap(b => b.products);

  const filteredProducts = allProducts.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const product = selectedProduct || filteredProducts[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 panel flex flex-col max-h-[calc(100vh-160px)] overflow-hidden">
        <div className="p-6 pb-5 border-b border-obsidian-800 shrink-0">
          <div className="flex items-center justify-between mb-5">
            <h2 className="sec-heading">PRODUCTS DB</h2>
            <span className="stat-label border border-obsidian-700 px-1.5 py-0.5">{filteredProducts.length}</span>
          </div>
          <div className="relative">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[#737373] font-mono text-[9px] tracking-widest">/&gt;</span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="QUERY.IDENTIFIER..."
              className="w-full bg-transparent border-b border-obsidian-700 pl-6 pr-3 py-2 text-[10px] font-mono tracking-widest text-white placeholder:text-[#404040] focus:border-[#A3A3A3] outline-none transition-colors uppercase"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          {filteredProducts.map(p => (
            <button
              key={p.asin}
              onClick={() => setSelectedProduct(p)}
              className={`w-full text-left px-5 py-4 transition-all duration-300 ${
                product?.asin === p.asin
                  ? 'bg-[#111111] border-l-2 border-sand-500'
                  : 'hover:bg-[#111111] border-l-2 border-transparent hover:border-obsidian-700'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className={`text-[13px] font-display tracking-wide truncate ${product?.asin === p.asin ? 'text-white' : 'text-[#A3A3A3]'} transition-colors`}>
                    {p.title}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[9px] font-mono text-[#737373] tracking-[0.2em] uppercase">{p.brand}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] font-mono text-white">₹{p.price.toLocaleString()}</span>
                  <div className="flex items-center gap-1 justify-end mt-1.5">
                    <span className="text-[9px] font-mono text-[#737373]">{p.rating}★</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {product && (
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="panel p-8 border-l-2 border-l-sand-500">
            <div className="flex items-start justify-between mb-10">
              <div>
                <h2 className="text-3xl font-display font-medium tracking-tight text-white leading-tight mb-4">{product.title}</h2>
                <div className="flex items-center gap-4">
                  <span className="text-[9px] font-mono text-[#737373] tracking-[0.2em] uppercase border border-obsidian-700 px-2 py-1">{product.brand}</span>
                  <span className="text-[9px] font-mono text-[#737373] tracking-[0.2em] uppercase border border-obsidian-700 px-2 py-1">{product.category}</span>
                  <span className="font-mono text-[9px] text-[#404040]">ID:{product.asin}</span>
                </div>
              </div>
              <div className="text-right pt-1">
                <div className="text-[32px] font-display font-normal text-white tracking-tighter">₹{product.price.toLocaleString()}</div>
                <div className="text-[11px] text-[#737373] line-through font-mono mt-2">₹{product.list_price.toLocaleString()}</div>
                <span className="inline-block mt-3 px-2 py-1 bg-obsidian-800 border border-obsidian-700 text-[9px] font-mono text-[#D4D4D4] tracking-widest">
                  {product.discount_pct}% MRG
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-6 border-t border-obsidian-800 pt-8">
              {[
                { label: 'RATING', value: `${product.rating}` },
                { label: 'REVIEWS', value: product.review_count.toLocaleString() },
                { label: 'SENTIMENT', value: `${product.sentiment.overall}/100` },
                { label: 'DISCOUNT', value: `-${product.discount_pct}%` },
              ].map(s => (
                <div key={s.label}>
                  <span className="stat-label block mb-3 text-[#A3A3A3]">{s.label}</span>
                  <span className="text-xl font-mono tracking-tight text-white">{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="panel p-8">
              <div className="flex items-center justify-between mb-8 border-b border-obsidian-800 pb-4">
                <h3 className="sec-heading">ASPECT SENTIMENT</h3>
              </div>
              
              <div className="space-y-5">
                {Object.entries(ASPECT_LABELS).map(([key, label]) => (
                  <SentimentBar key={key} label={label} value={product.sentiment.aspects[key] || 0} />
                ))}
              </div>
              
              <div className="h-[220px] mt-8">
                <Plot
                  data={[{
                    type: 'scatterpolar',
                    r: [...Object.values(product.sentiment.aspects), Object.values(product.sentiment.aspects)[0]],
                    theta: [...Object.values(ASPECT_LABELS), Object.values(ASPECT_LABELS)[0]],
                    fill: 'none',
                    line: { color: '#00E5FF', width: 1.5 },
                  }]}
                  layout={{
                    ...CHART_LAYOUT_BASE,
                    polar: {
                      bgcolor: 'rgba(0,0,0,0)',
                      radialaxis: { visible: true, range: [0, 100], color: '#404040', gridcolor: '#171717', showticklabels: false },
                      angularaxis: { color: '#A3A3A3', gridcolor: '#171717', tickfont: { size: 9, family: 'JetBrains Mono' } },
                    },
                    showlegend: false,
                    margin: { t: 20, l: 30, r: 30, b: 20 },
                  }}
                  config={{ responsive: true, displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </div>

            <div className="panel p-8 flex flex-col">
              <div className="flex items-center justify-between mb-8 border-b border-obsidian-800 pb-4">
                <h3 className="sec-heading">REVIEW INTELLIGENCE</h3>
              </div>

              <div className="mb-8">
                <p className="text-[13px] font-display text-[#D4D4D4] leading-relaxed border-l-2 border-obsidian-700 pl-5 tracking-wide">"{product.review_summary}"</p>
              </div>

              <div className="space-y-8 flex-1">
                <div>
                  <div className="mb-4">
                    <span className="stat-label text-[#FAFAFA] border-b border-obsidian-800 pb-2 pr-4">[+] CONSENSUS</span>
                  </div>
                  <div className="space-y-3">
                    {(product.sentiment.topPositive || []).slice(0, 4).map((t, i) => (
                      <div key={i} className="flex items-start gap-3 text-[10px] font-mono text-[#A3A3A3] tracking-wide">
                        <span className="text-[#D4D4D4] shrink-0 select-none">++</span>
                        <span>{t}</span>
                      </div>
                    ))}
                    {(!product.sentiment.topPositive || product.sentiment.topPositive.length === 0) && (
                      <span className="text-[10px] font-mono text-[#737373] italic">No strong themes</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="mb-4">
                    <span className="stat-label border-b border-obsidian-800 pb-2 pr-4">[-] FRICTION</span>
                  </div>
                  <div className="space-y-3">
                    {(product.sentiment.topNegative || []).slice(0, 4).map((t, i) => (
                      <div key={i} className="flex items-start gap-3 text-[10px] font-mono text-[#737373] tracking-wide">
                        <span className="text-[#404040] shrink-0 select-none">--</span>
                        <span>{t}</span>
                      </div>
                    ))}
                    {(!product.sentiment.topNegative || product.sentiment.topNegative.length === 0) && (
                      <span className="text-[10px] font-mono text-[#737373] italic">No strong complaints</span>
                    )}
                  </div>
                </div>
              </div>

              {product.sample_reviews && product.sample_reviews.length > 0 && (
                <div className="mt-10 pt-8 border-t border-obsidian-800">
                  <span className="stat-label block mb-5">RAW SAMPLE DATA</span>
                  <div className="space-y-4 max-h-48 overflow-y-auto pr-2">
                    {product.sample_reviews.map((r, i) => (
                      <div key={i} className="bg-[#090909] border border-obsidian-800 px-5 py-4">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-[9px] font-mono text-[#737373] tracking-[0.2em] uppercase">RAT:{r.rating}</span>
                          <span className="text-[9px] font-mono text-[#404040]">{r.date}</span>
                        </div>
                        <p className="text-[11px] font-mono text-[#A3A3A3] leading-relaxed italic line-clamp-3 bg-obsidian-900 px-2 py-1">"{r.text}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
