import React from 'react';
import Plot from 'react-plotly.js';

const CHART_LAYOUT_BASE = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(0,0,0,0)',
  font: { family: 'DM Sans, sans-serif', color: '#A3A3A3', size: 10 },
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

export default function AgentInsights({ data }) {
  const { agent_insights, anomalies, value_analysis, brands } = data;

  const valueScatterData = [{
    x: (value_analysis || []).map(v => v.avg_price),
    y: (value_analysis || []).map(v => v.sentiment_score),
    text: (value_analysis || []).map(v => `<b>${v.brand}</b><br>AVG: ₹${v.avg_price}<br>SENTIMENT: ${v.sentiment_score}/100<br>EFF: ${v.sentiment_per_1k_rupees}<br>VERDICT: ${v.verdict}`),
    hoverinfo: 'text',
    mode: 'markers+text',
    textposition: 'top center',
    textfont: { size: 9, color: '#A3A3A3', family: 'JetBrains Mono' },
    marker: {
      size: (value_analysis || []).map(v => Math.max(8, v.sentiment_per_1k_rupees * 1.5)),
      color: (value_analysis || []).map(v => BRAND_COLORS[v.brand]),
      opacity: 0.9,
      line: { width: 1, color: '#000000' },
    },
    type: 'scatter',
  }];

  const trustBrands = brands.filter(b => b.trust_signals);

  return (
    <div className="space-y-6">
      <div className="panel p-8 border-l-2 border-l-sand-500">
        <div className="mb-8">
          <h2 className="text-2xl font-display text-white tracking-tight uppercase">SYNTHESIS ENGINE OUTPUT</h2>
          <p className="text-[11px] font-mono text-[#737373] mt-2 tracking-widest leading-relaxed">MACHINE GENERATED OBSERVATIONS ACROSS {data.metadata.total_reviews_analyzed.toLocaleString()} VECTORS</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          {(agent_insights || []).map((insight, i) => (
            <div key={i} className="border-t border-obsidian-800 pt-5">
              <h3 className="text-[10px] font-mono text-[#FAFAFA] mb-3 tracking-widest">[{insight.title}]</h3>
              <p className="text-[13px] font-body text-[#D4D4D4] leading-relaxed">{insight.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel p-6">
          <div className="mb-6 text-center">
            <h2 className="sec-heading">VALUE EFFICIENCY</h2>
            <p className="sec-sub">PRICE VS SENTIMENT SCATTER</p>
          </div>
          <div className="h-[350px]">
            <Plot
              data={valueScatterData}
              layout={{
                ...CHART_LAYOUT_BASE,
                xaxis: { ...AXIS_COMMON, title: { text: 'AVG PRICE (INR)', font: { size: 9 } } },
                yaxis: { ...AXIS_COMMON, title: { text: 'SENTIMENT SCORE', font: { size: 9 } }, range: [0, 100] },
                showlegend: false,
                margin: { t: 20, l: 40, r: 20, b: 40 },
              }}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>

        <div className="panel overflow-hidden">
          <div className="p-6 pb-4 border-b border-obsidian-800">
            <h2 className="sec-heading text-center">EFFICIENCY RANKING</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-obsidian-900 border-b border-obsidian-800 text-center">
                  <th className="px-5 py-4 stat-label">IDX</th>
                  <th className="px-5 py-4 stat-label text-left">BRAND</th>
                  <th className="px-5 py-4 stat-label">AVG PRICE</th>
                  <th className="px-5 py-4 stat-label">SENTIMENT</th>
                  <th className="px-5 py-4 stat-label">PTS/₹1k</th>
                  <th className="px-5 py-4 stat-label text-right">VERDICT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-800">
                {(value_analysis || []).map((v, i) => (
                  <tr key={v.brand} className="hover:bg-[#111111] transition-colors text-center">
                    <td className="px-5 py-5 data-cell text-[#737373]">{(i + 1).toString().padStart(2, '0')}</td>
                    <td className="px-5 py-5 text-left">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5" style={{ backgroundColor: BRAND_COLORS[v.brand] }} />
                        <span className="text-sm font-display text-white">{v.brand}</span>
                      </div>
                    </td>
                    <td className="px-5 py-5 data-cell">₹{v.avg_price.toLocaleString()}</td>
                    <td className="px-5 py-5 data-cell">{v.sentiment_score}/100</td>
                    <td className="px-5 py-5">
                      <span className="font-mono text-[13px] text-white">
                        {v.sentiment_per_1k_rupees}
                      </span>
                    </td>
                    <td className="px-5 py-5 text-right">
                      <span className="font-mono text-[9px] uppercase tracking-widest text-[#D4D4D4]">
                        {v.verdict.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {anomalies && anomalies.length > 0 && (
        <div className="panel p-8 border-l-2 border-l-[#737373]">
          <div className="mb-8 flex justify-between items-end">
            <div>
              <h2 className="sec-heading">FLAGGED ANOMALIES</h2>
              <p className="sec-sub">IRREGULARITIES DETECTED IN DATA SET</p>
            </div>
            <span className="text-[10px] font-mono text-[#D4D4D4] tracking-widest bg-[#111111] px-3 py-1.5 border border-obsidian-800">
              COUNT: {anomalies.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {anomalies.map((a, i) => (
              <div key={i} className="bg-[#0D0D0D] border border-obsidian-800 p-5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-white font-mono text-[10px] tracking-[0.2em] uppercase">{a.brand}</span>
                  {a.product && <span className="text-[#A3A3A3] font-mono text-[9px] truncate max-w-[120px]">/ {a.product}</span>}
                  <span className="ml-auto text-[#737373] font-mono text-[9px] tracking-widest uppercase">PRI:{a.severity}</span>
                </div>
                <p className="text-[12px] font-body text-[#D4D4D4] leading-relaxed">{a.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {trustBrands.length > 0 && (
        <div className="panel p-8">
          <div className="mb-8 border-b border-obsidian-800 pb-4">
            <h2 className="sec-heading">VERACITY DIAGNOSTICS</h2>
            <p className="sec-sub">REVIEW BOT AND AUTHENTICITY ANALYSIS</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-0 border border-obsidian-800">
            {trustBrands.map((brand, i) => (
              <div key={brand.name} className={`bg-[#0D0D0D] p-5 ${i !== trustBrands.length - 1 ? 'border-r border-obsidian-800' : ''}`}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-1.5 h-1.5" style={{ backgroundColor: BRAND_COLORS[brand.name] }} />
                  <span className="text-[10px] font-mono uppercase text-[#FAFAFA] tracking-[0.2em]">{brand.name}</span>
                </div>
                <div className="space-y-5">
                  <div>
                    <span className="stat-label block mb-2 text-[#737373]">SCORE</span>
                    <span className="text-3xl font-display font-medium text-white tracking-tighter">
                      {brand.trust_signals.trust_score}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono space-y-2">
                    <div className="flex justify-between text-[#A3A3A3] tracking-widest">
                      <span>VERIFIED</span>
                      <span className="text-white">{brand.trust_signals.verified_purchase_pct}%</span>
                    </div>
                    <div className="flex justify-between text-[#A3A3A3] tracking-widest">
                      <span>UNIQUE</span>
                      <span className="text-white">{brand.trust_signals.unique_review_pct}%</span>
                    </div>
                  </div>
                  {brand.trust_signals.j_curve_detected && (
                    <div className="text-[9px] font-mono tracking-widest text-[#737373] bg-[#111111] mt-3 px-2 py-1.5 text-center border border-obsidian-800">
                      J-CURVE DETECTED
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-[#090909] border border-obsidian-800 p-5 flex justify-between items-center text-[9px] font-mono text-[#737373] uppercase tracking-widest">
        <span>ENGINE: {data.metadata.methodology}</span>
        <span>SYS.TIME: {new Date(data.metadata.generated_at).toISOString()}</span>
      </div>
    </div>
  );
}
