import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';

const CHART_LAYOUT_BASE = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(0,0,0,0)',
  font: { family: 'DM Sans, sans-serif', color: '#A3A3A3', size: 10 },
  margin: { t: 30, l: 40, r: 20, b: 40 },
  hovermode: 'closest',
};

const GRID_COLOR = '#171717';
const AXIS_COMMON = { gridcolor: GRID_COLOR, zerolinecolor: GRID_COLOR, linecolor: GRID_COLOR };

const BRAND_COLORS = {
  'Safari': '#00E5FF',          // Cyan
  'American Tourister': '#FF3366', // Vibrant Pink/Red
  'Skybags': '#B026FF',         // Electric Purple
  'VIP': '#FFD600',             // Deep Yellow / Amber
  'Aristocrat': '#00FFA3',      // Spring Green
  'Nasher Miles': '#FF6B00',    // Bright Orange
};

export default function DashboardOverview({ data }) {
  const { brands } = data;
  const allProducts = brands.flatMap(b => b.products);
  const totalProducts = allProducts.length;
  const totalReviews = brands.reduce((s, b) => s + b.reviews_analyzed, 0);
  const avgSentiment = brands.length > 0 
    ? Math.round(brands.reduce((s, b) => s + b.sentiment.overall, 0) / brands.length) 
    : 0;

  const bubbleData = useMemo(() => [{
    x: brands.map(b => b.avg_price),
    y: brands.map(b => b.avg_discount_pct),
    text: brands.map(b => `<b>${b.name}</b><br>Sentiment: ${b.sentiment.overall}<br>Reviews: ${b.reviews_analyzed}<br>Rating: ${b.avg_rating}`),
    hoverinfo: 'text',
    mode: 'markers+text',
    textposition: 'top center',
    textfont: { size: 10, color: '#D4D4D4', family: 'JetBrains Mono' },
    marker: {
      size: brands.map(b => Math.max(12, Math.sqrt(b.reviews_analyzed) * 1.5)),
      color: brands.map(b => b.sentiment.overall),
      colorscale: [[0, '#262626'], [0.5, '#A3A3A3'], [1, '#FAFAFA']],
      showscale: true,
      opacity: 0.9,
      line: { width: 1, color: '#0A0A0A' },
      colorbar: {
        title: { text: 'SENTIMENT', font: { color: '#A3A3A3', size: 9 } },
        tickfont: { color: '#A3A3A3', size: 9 },
        thickness: 4,
        outlinewidth: 0,
        bgcolor: 'rgba(0,0,0,0)',
      },
    },
    type: 'scatter',
  }], [brands]);

  const aspectData = useMemo(() => {
    const aspects = ['wheels', 'handle', 'zipper', 'material', 'durability', 'size'];
    return brands.map(brand => ({
      x: aspects.map(a => a.toUpperCase()),
      y: aspects.map(a => brand.sentiment.aspects[a] || 0),
      name: brand.name,
      type: 'bar',
      marker: { color: BRAND_COLORS[brand.name], opacity: 0.9 },
    }));
  }, [brands]);

  const priceBoxData = useMemo(() => 
    brands.map(brand => ({
      y: brand.products.map(p => p.price),
      name: brand.name,
      type: 'box',
      marker: { color: BRAND_COLORS[brand.name] },
      line: { color: BRAND_COLORS[brand.name], width: 1 },
      fillcolor: 'transparent',
    })),
    [brands]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-[1px] bg-obsidian-800 animate-fade-in border border-obsidian-800">
        {[
          { label: 'BRANDS TRACKED', value: brands.length },
          { label: 'PRODUCTS ANALYZED', value: totalProducts },
          { label: 'REVIEWS SYNTHESIZED', value: totalReviews.toLocaleString() },
          { label: 'AVG MARKET SENTIMENT', value: `${avgSentiment}/100` },
        ].map((kpi, i) => (
          <div key={i} className="bg-obsidian-900 p-6 flex flex-col justify-between h-32 hover:bg-obsidian-800 transition-colors">
            <span className="stat-label">{kpi.label}</span>
            <div className="stat-value">{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 panel p-6">
          <div className="mb-4 text-center">
            <h2 className="sec-heading">MARKET POSITIONING MAP</h2>
            <p className="sec-sub">PRICE VS DISCOUNT %</p>
          </div>
          <div className="h-[360px]">
            <Plot
              data={bubbleData}
              layout={{
                ...CHART_LAYOUT_BASE,
                xaxis: { ...AXIS_COMMON, title: { text: 'AVG PRICE (INR)', font: { size: 9 } } },
                yaxis: { ...AXIS_COMMON, title: { text: 'AVG DISCOUNT %', font: { size: 9 } } },
                showlegend: false,
              }}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>

        <div className="lg:col-span-2 panel p-6">
          <div className="mb-4 text-center">
            <h2 className="sec-heading">PRICE DISTRIBUTION</h2>
            <p className="sec-sub">PRODUCT-LEVEL VARIANCE</p>
          </div>
          <div className="h-[360px]">
            <Plot
              data={priceBoxData}
              layout={{
                ...CHART_LAYOUT_BASE,
                xaxis: { ...AXIS_COMMON },
                yaxis: { ...AXIS_COMMON, title: { text: 'PRICE (INR)', font: { size: 9 } } },
                showlegend: false,
              }}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>
      </div>

      <div className="panel p-6">
        <div className="mb-6 flex items-end justify-between border-b border-obsidian-800 pb-3">
          <div>
            <h2 className="sec-heading">ASPECT SENTIMENT BREAKDOWN</h2>
            <p className="sec-sub">COMPARATIVE ANALYSIS ACROSS 6 DIMENSIONS</p>
          </div>
        </div>
        <div className="h-[320px]">
          <Plot
            data={aspectData}
            layout={{
              ...CHART_LAYOUT_BASE,
              barmode: 'group',
              xaxis: { ...AXIS_COMMON },
              yaxis: { ...AXIS_COMMON, title: { text: 'SENTIMENT SCORE', font: { size: 9 } }, range: [0, 100] },
              legend: { orientation: 'h', y: -0.15, font: { size: 9, family: 'JetBrains Mono' } },
            }}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="p-6 pb-4 border-b border-obsidian-800">
          <h2 className="sec-heading">BRAND MARKET SNAPSHOT</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-obsidian-900 border-b border-obsidian-800">
                {['BRAND', 'TIER', 'AVG PRICE', 'DISCOUNT', 'RATING', 'REVIEWS', 'SENTIMENT', 'DOMINANT PRAISE', 'DOMINANT COMPLAINT'].map(h => (
                  <th key={h} className="px-6 py-4 stat-label whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-800">
              {brands.map(brand => (
                <tr key={brand.name} className="hover:bg-[#111111] transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5" style={{ backgroundColor: BRAND_COLORS[brand.name] }} />
                      <span className="font-display font-medium text-white text-[13px] tracking-wide">{brand.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-[9px] font-mono tracking-[0.2em] text-[#A3A3A3] uppercase">{brand.tier}</span>
                  </td>
                  <td className="px-6 py-5 data-cell">₹{brand.avg_price.toLocaleString()}</td>
                  <td className="px-6 py-5 data-cell">{brand.avg_discount_pct}%</td>
                  <td className="px-6 py-5 data-cell">{brand.avg_rating}</td>
                  <td className="px-6 py-5 data-cell text-[#A3A3A3]">{brand.reviews_analyzed.toLocaleString()}</td>
                  <td className="px-6 py-5">
                    <span className={`data-cell font-medium ${brand.sentiment.overall > 60 ? 'text-[#EBEBEB]' : 'text-[#737373]'}`}>
                      {brand.sentiment.overall}
                    </span>
                    <span className="text-[9px] text-[#737373] ml-1">/100</span>
                  </td>
                  <td className="px-6 py-5 text-[11px] font-body text-[#D4D4D4] max-w-[160px] truncate">
                    {brand.top_praise?.[0]?.substring(0, 45) || '—'}
                  </td>
                  <td className="px-6 py-5 text-[11px] font-body text-[#737373] max-w-[160px] truncate">
                    {brand.top_complaints?.[0]?.substring(0, 45) || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
