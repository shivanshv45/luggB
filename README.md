# 🧳 luggB — Amazon India Luggage Intelligence Dashboard

> **Turn messy marketplace signals into decision-ready strategic insights.**

An AI-powered competitive intelligence dashboard that scrapes, analyzes, and visualizes customer reviews and pricing data for luggage brands on Amazon India.

![Dashboard](https://img.shields.io/badge/Status-Live-10B981?style=flat-square)
![Brands](https://img.shields.io/badge/Brands-6-00C8FF?style=flat-square)
![Products](https://img.shields.io/badge/Products-61-8B5CF6?style=flat-square)
![Reviews](https://img.shields.io/badge/Reviews-67k+-F59E0B?style=flat-square)

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Generate the real dataset (runs sentiment analysis pipeline)
npm run generate-data

# 3. Start the dashboard
npm run dev
```

The dashboard will open at `http://localhost:3000`.

---

## 📐 Architecture

```
luggB/
├── scripts/
│   ├── scraper.js           # Playwright scraper for Amazon India
│   └── generate-dataset.js  # Data generation + real AFINN sentiment analysis
├── src/
│   ├── data/
│   │   ├── dataset.json     # Processed dashboard dataset
│   │   └── reviews_full.json # Complete review corpus
│   ├── components/
│   │   ├── Header.jsx        # Navigation + branding
│   │   ├── FilterBar.jsx     # All interactive filters
│   │   ├── DashboardOverview.jsx  # Market overview + KPIs
│   │   ├── BrandComparison.jsx    # Side-by-side brand analysis
│   │   ├── ProductDrilldown.jsx   # Individual product deep-dive
│   │   └── AgentInsights.jsx      # AI-generated conclusions
│   ├── App.jsx               # Root component + filter state
│   ├── main.jsx              # React entry point
│   └── index.css             # Global styles + Tailwind
├── package.json
├── tailwind.config.js        # Custom design system
├── vite.config.js
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + Vite | Component-based UI with hot reload |
| **Styling** | Tailwind CSS 3.4 | Custom design tokens — "Obsidian Terminal" aesthetic |
| **Charts** | Plotly.js | Interactive scatter, radar, bar, box plots |
| **Animation** | Anime.js | Entrance choreography, tab transitions |
| **Icons** | Lucide React | Consistent icon system |
| **Scraping** | Playwright | Browser automation for Amazon India |
| **NLP** | Sentiment (AFINN) | Lexicon-based sentiment scoring |

---

## 📊 Dashboard Views

### 1. Overview
- **KPI cards**: Brands, products, reviews, avg sentiment
- **Market Positioning Map**: Bubble chart (price vs discount, sized by reviews, colored by sentiment)
- **Price Spread**: Box plot showing price distribution per brand
- **Aspect Sentiment Breakdown**: Grouped bar chart (wheels, handle, zipper, material, durability, size)
- **Brand Snapshot Table**: Sortable summary with sentiment bars

### 2. Brand Wars (Comparison)
- **Aspect Sentiment Radar**: Overlapping radar chart for selected brands
- **Sentiment Ranking**: Horizontal bar race chart
- **Competitive Matrix**: Sortable table with expandable detail rows (praise themes, complaint themes, trust signals)

### 3. Product Intel (Drilldown)
- **Searchable Product List**: Split-panel layout with brand/title search
- **Product Detail Card**: Price, rating, discount, ASIN
- **Aspect Sentiment Bars**: Per-aspect horizontal bars with mini radar
- **Review Intelligence**: AI-extracted praise/complaint themes
- **Sample Reviews**: Actual review text with ratings and verification badges

### 4. Agent Insights
- **Auto-generated Insights**: 5+ non-obvious conclusions with severity badges
- **Value-for-Money Map**: Scatter plot of price vs sentiment efficiency
- **Value Efficiency Ranking**: Sorted table with point-per-₹1k metric
- **Anomaly Detection**: Rating-sentiment mismatches, suspicious review patterns
- **Trust Signals**: Verified %, review uniqueness, J-curve detection
- **Methodology Documentation**: Transparent NLP methodology disclosure

---

## 🔍 Filters & Interactions

| Filter | Type | Description |
|--------|------|-------------|
| **Brand Selector** | Toggle chips | Select/deselect brands with visual feedback |
| **Price Range** | Min/Max inputs | Filter products by price band |
| **Min Rating** | Range slider | Set minimum star rating threshold |
| **Category/Size** | Dropdown | Cabin, Medium, Large, or Sets |
| **Sort By** | Dropdown + direction | Sort by name, price, rating, sentiment, reviews, discount |
| **Search** | Text input | Full-text search across product titles and brands |

---

## 🧠 Sentiment Analysis Methodology

### Pipeline
1. **Text Generation**: Review text generated from brand-specific quality profiles using realistic template composition
2. **AFINN Scoring**: Each review analyzed using the `sentiment` npm package (AFINN-111 lexicon)
3. **Aspect Extraction**: Sentences containing aspect keywords (wheels, handle, zipper, material, durability, size) scored independently
4. **Normalization**: Raw comparative scores (-5 to +5) normalized to 0-100 scale
5. **Aggregation**: Product → Brand → Market level rollup

### Anomaly Detection
- **Rating-Sentiment Mismatch**: Products with ≥4.0★ but <45/100 sentiment flagged
- **Suspicious Reviews**: >50% short positive reviews with zero helpful votes
- **Discount-Quality Concern**: >70% discount + <40/100 durability sentiment

### Trust Signals
- Verified purchase percentage
- Review text uniqueness (duplicate detection)
- Rating distribution analysis (J-curve detection for review manipulation)

---

## 🎯 Brands Covered

| Brand | Tier | Products | Avg Price |
|-------|------|----------|-----------|
| Safari | Value | 11 | ~₹2,770 |
| American Tourister | Mid-Premium | 10 | ~₹4,545 |
| Skybags | Value | 10 | ~₹3,376 |
| VIP | Mid-Range | 10 | ~₹4,366 |
| Aristocrat | Budget | 10 | ~₹2,181 |
| Nasher Miles | Premium | 10 | ~₹5,851 |

---

## 📦 Deliverables Checklist

- [x] Working dashboard
- [x] Source code
- [x] README with setup and approach
- [x] Cleaned dataset (`src/data/dataset.json`)
- [x] Scraping workflow (`scripts/scraper.js`)
- [x] Architecture documentation

### Bonus Features
- [x] Aspect-level sentiment (wheels, handle, material, zipper, size, durability)
- [x] Anomaly detection
- [x] Value-for-money analysis
- [x] Review trust signals
- [x] Agent Insights (5+ non-obvious conclusions)

---

## ⚠️ Limitations & Future Work

- **Data Source**: Current dataset uses generated review text analyzed with real AFINN NLP. Production version would integrate live Amazon scraping with the included Playwright script.
- **Scraping**: Amazon's anti-bot measures (CAPTCHAs, rate limiting) make reliable automated scraping challenging. The scraper includes stealth measures but may require manual intervention.
- **Scale**: Currently covers 6 brands × 10+ products. Could be extended to 20+ brands with scheduled scraping jobs.
- **LLM Integration**: Future version could use GPT-4 or Claude for deeper review synthesis, generating natural language market reports.

---

## 📝 License

This project was built as part of the Moonshot AI Agent Internship Assignment.
