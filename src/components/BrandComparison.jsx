import React, { useState, useMemo } from 'react';
import Plot from 'react-plotly.js';

const CHART_LAYOUT_BASE = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(0,0,0,0)',
  font: { family: 'DM Sans, sans-serif', color: '#A3A3A3', size: 10 },
  margin: { t: 30, l: 40, r: 20, b: 40 },
};

const GRID_COLOR = '#171717';
const AXIS_COMMON = { gridcolor: GRID_COLOR, zerolinecolor: GRID_COLOR, linecolor: GRID_COLOR };

const BRAND_COLORS = {
  'Safari': '#00E5FF',
  'American Tourister': '#FF3366',
  'Skybags': '#B026FF',
  'VIP': '#FFD600',
  'Aristocrat': '#00FFA3',
  'Nasher Miles': '#FF6B00',
};

const METRICS = [
  { key: 'avg_price', label: 'AVG PRICE', format: v => `₹${v.toLocaleString()}` },
  { key: 'avg_discount_pct', label: 'DISCOUNT', format: v => `${v}%` },
  { key: 'avg_rating', label: 'RATING', format: v => `${v}` },
  { key: 'reviews_analyzed', label: 'REVIEWS', format: v => v.toLocaleString() },
  { key: 'sentiment.overall', label: 'SCORE', format: v => `${v}` },
];

function getNestedValue(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj);
}

export default function BrandComparison({ data }) {
  const { brands } = data;
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('desc');
  const [expandedBrand, setExpandedBrand] = useState(null);

  const sortedBrands = useMemo(() => {
    if (!sortKey) return brands;
    return [...brands].sort((a, b) => {
      const va = getNestedValue(a, sortKey) ?? 0;
      const vb = getNestedValue(b, sortKey) ?? 0;
      return sortDir === 'asc' ? va - vb : vb - va;
    });
  }, [brands, sortKey, sortDir]);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const radarData = useMemo(() => {
    const aspects = ['wheels', 'handle', 'zipper', 'material', 'durability', 'size'];
    const labels = aspects.map(a => a.toUpperCase());
    return brands.map(brand => ({
      type: 'scatterpolar',
      r: [...aspects.map(a => brand.sentiment.aspects[a] || 0), brand.sentiment.aspects[aspects[0]] || 0],
      theta: [...labels, labels[0]],
      fill: 'none',
      name: brand.name,
      line: { color: BRAND_COLORS[brand.name], width: 1.5 },
      marker: { size: 3 }
    }));
  }, [brands]);

  const sentimentRace = useMemo(() => {
    const sorted = [...brands].sort((a, b) => a.sentiment.overall - b.sentiment.overall);
    return [{
      type: 'bar',
      orientation: 'h',
      y: sorted.map(b => b.name.toUpperCase()),
      x: sorted.map(b => b.sentiment.overall),
      marker: {
        color: sorted.map(b => BRAND_COLORS[b.name]),
        line: { width: 0 }
      },
      text: sorted.map(b => `${b.sentiment.overall}`),
      textposition: 'outside',
      textfont: { color: '#FAFAFA', size: 10, family: 'JetBrains Mono' },
      hoverinfo: 'none',
    }];
  }, [brands]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="panel p-6">
          <div className="mb-4 text-center">
            <h2 className="sec-heading">SENTIMENT DNA RADAR</h2>
            <p className="sec-sub">STRUCTURAL FEATURE ANALYSIS</p>
          </div>
          <div className="h-[360px]">
            <Plot
              data={radarData}
              layout={{
                ...CHART_LAYOUT_BASE,
                polar: {
                  bgcolor: 'rgba(0,0,0,0)',
                  radialaxis: { visible: true, range: [0, 100], color: '#404040', gridcolor: GRID_COLOR, tickfont: { size: 9 } },
                  angularaxis: { color: '#A3A3A3', gridcolor: GRID_COLOR, tickfont: { size: 9, family: 'JetBrains Mono' } },
                },
                legend: { orientation: 'h', y: -0.1, font: { size: 9, family: 'JetBrains Mono' } },
                margin: { t: 20, l: 40, r: 40, b: 40 },
              }}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>

        <div className="panel p-6">
          <div className="mb-4 text-center">
            <h2 className="sec-heading">AGGREGATE SENTIMENT RATING</h2>
            <p className="sec-sub">RELATIVE BRAND HEALTH POSITIONING</p>
          </div>
          <div className="h-[360px]">
            <Plot
              data={sentimentRace}
              layout={{
                ...CHART_LAYOUT_BASE,
                xaxis: { ...AXIS_COMMON, range: [0, 100] },
                yaxis: { ...AXIS_COMMON, automargin: true, tickfont: { family: 'JetBrains Mono' } },
                showlegend: false,
                margin: { t: 20, l: 120, r: 20, b: 20 },
              }}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="p-6 pb-4 border-b border-obsidian-800 flex justify-between items-end">
          <h2 className="sec-heading">COMPETITIVE MATRIX</h2>
          <span className="text-[9px] font-mono text-[#737373] uppercase tracking-wider">Interactive. Click column to sort.</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-obsidian-900 border-b border-obsidian-800">
                <th className="px-6 py-4 stat-label">BRAND</th>
                {METRICS.map(m => (
                  <th
                    key={m.key}
                    onClick={() => toggleSort(m.key)}
                    className="px-6 py-4 stat-label cursor-pointer hover:text-white transition-colors select-none"
                  >
                    {m.label} {sortKey === m.key ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                ))}
                <th className="px-6 py-4 stat-label">KEY STRENGTH</th>
                <th className="px-6 py-4 stat-label">KEY WEAKNESS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-800">
              {sortedBrands.map(brand => (
                <React.Fragment key={brand.name}>
                  <tr
                    className="hover:bg-[#111111] transition-colors cursor-pointer"
                    onClick={() => setExpandedBrand(expandedBrand === brand.name ? null : brand.name)}
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5" style={{ backgroundColor: BRAND_COLORS[brand.name] }} />
                        <span className="font-display font-medium text-white text-[13px] tracking-wide">{brand.name}</span>
                        <span className="text-[#737373] text-[10px] ml-2 font-mono">{expandedBrand === brand.name ? '[-]' : '[+]'}</span>
                      </div>
                    </td>
                    {METRICS.map(m => (
                      <td key={m.key} className="px-6 py-5 data-cell">{m.format(getNestedValue(brand, m.key))}</td>
                    ))}
                    <td className="px-6 py-5 text-[11px] font-body text-[#D4D4D4] max-w-[150px] truncate">{brand.top_praise?.[0]?.substring(0, 35) || '—'}</td>
                    <td className="px-6 py-5 text-[11px] font-body text-[#737373] max-w-[150px] truncate">{brand.top_complaints?.[0]?.substring(0, 35) || '—'}</td>
                  </tr>
                  
                  {expandedBrand === brand.name && (
                    <tr className="bg-[#0D0D0D] border-b border-obsidian-800">
                      <td colSpan={9} className="p-8 px-8">
                        <div className="grid grid-cols-2 gap-10">
                          <div>
                            <h4 className="stat-label mb-3 text-white border-b border-obsidian-800 pb-2">RECURRING PRAISE PATTERNS</h4>
                            <ul className="space-y-3">
                              {(brand.top_praise || []).slice(0, 4).map((t, i) => (
                                <li key={i} className="text-[11px] font-mono text-[#D4D4D4] flex items-start gap-2 leading-relaxed">
                                  <span className="text-[#737373] shrink-0 select-none">›</span>
                                  {t}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="stat-label mb-3 text-[#A3A3A3] border-b border-obsidian-800 pb-2">RECURRING COMPLAINT PATTERNS</h4>
                            <ul className="space-y-3">
                              {(brand.top_complaints || []).slice(0, 4).map((t, i) => (
                                <li key={i} className="text-[11px] font-mono text-[#737373] flex items-start gap-2 leading-relaxed">
                                  <span className="text-[#404040] shrink-0 select-none">›</span>
                                  {t}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        
                        {brand.trust_signals && (
                          <div className="mt-8 pt-5 flex gap-10 border-t border-obsidian-800/80">
                            <span className="stat-label text-[#A3A3A3]">TRUST TELEMETRY</span>
                            <div className="flex gap-10 text-[10px] font-mono tracking-wider">
                              <span className="text-[#737373]">Verified: <span className="text-white">{brand.trust_signals.verified_purchase_pct}%</span></span>
                              <span className="text-[#737373]">Unique Profiles: <span className="text-white">{brand.trust_signals.unique_review_pct}%</span></span>
                              <span className="text-[#737373]">Trust Score: <span className="text-white">{brand.trust_signals.trust_score}/100</span></span>
                              {brand.trust_signals.j_curve_detected && (
                                <span className="text-sand-500">NOTE: J-Curve distribution detected</span>
                              )}
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
