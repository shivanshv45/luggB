

import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const BRANDS = [
  { name: 'Safari', searchQuery: 'Safari luggage trolley bag' },
  { name: 'American Tourister', searchQuery: 'American Tourister trolley bag' },
  { name: 'Skybags', searchQuery: 'Skybags luggage trolley bag' },
  { name: 'VIP', searchQuery: 'VIP luggage trolley bag' },
  { name: 'Aristocrat', searchQuery: 'Aristocrat luggage trolley bag' },
  { name: 'Nasher Miles', searchQuery: 'Nasher Miles luggage trolley bag' },
];

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
];

function randomDelay(min = 2000, max = 5000) {
  return new Promise(resolve => setTimeout(resolve, Math.random() * (max - min) + min));
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function scrapeProductListings(page, brand) {
  const searchUrl = `https://www.amazon.in/s?k=${encodeURIComponent(brand.searchQuery)}&i=luggage`;
  console.log(`   Searching: ${searchUrl}`);
  
  await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await randomDelay(3000, 6000);

  const products = await page.evaluate(() => {
    const cards = document.querySelectorAll('[data-component-type="s-search-result"]');
    const results = [];

    for (const card of cards) {
      try {
        const titleEl = card.querySelector('h2 a span');
        const linkEl = card.querySelector('h2 a');
        const priceEl = card.querySelector('.a-price .a-offscreen');
        const listPriceEl = card.querySelector('.a-price.a-text-price .a-offscreen');
        const ratingEl = card.querySelector('.a-icon-alt');
        const reviewCountEl = card.querySelector('.a-size-base.s-underline-text');
        const asin = card.getAttribute('data-asin');

        if (!titleEl || !priceEl || !asin) continue;

        const price = parseFloat(priceEl.textContent.replace(/[₹,]/g, ''));
        const listPrice = listPriceEl ? parseFloat(listPriceEl.textContent.replace(/[₹,]/g, '')) : price;
        const rating = ratingEl ? parseFloat(ratingEl.textContent.split(' ')[0]) : null;
        const reviewCount = reviewCountEl ? parseInt(reviewCountEl.textContent.replace(/[,()]/g, '')) : 0;

        results.push({
          asin,
          title: titleEl.textContent.trim(),
          url: linkEl ? 'https://www.amazon.in' + linkEl.getAttribute('href') : null,
          price,
          list_price: listPrice,
          discount_pct: listPrice > price ? Math.round((1 - price / listPrice) * 100) : 0,
          rating,
          review_count: reviewCount,
        });
      } catch (e) {
        
      }
    }
    return results;
  });

  console.log(`   Found ${products.length} products for ${brand.name}`);
  return products.slice(0, 12); 
}

async function scrapeProductReviews(page, product, maxReviews = 20) {
  const reviewUrl = `https://www.amazon.in/product-reviews/${product.asin}/ref=cm_cr_dp_d_show_all_btm?ie=UTF8&reviewerType=all_reviews&sortBy=recent`;
  
  try {
    await page.goto(reviewUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await randomDelay(2000, 4000);

    const reviews = await page.evaluate(() => {
      const reviewEls = document.querySelectorAll('[data-hook="review"]');
      const results = [];

      for (const el of reviewEls) {
        try {
          const ratingEl = el.querySelector('[data-hook="review-star-rating"] .a-icon-alt');
          const textEl = el.querySelector('[data-hook="review-body"] span');
          const dateEl = el.querySelector('[data-hook="review-date"]');
          const verifiedEl = el.querySelector('[data-hook="avp-badge"]');
          const helpfulEl = el.querySelector('[data-hook="helpful-vote-statement"]');

          const rating = ratingEl ? parseFloat(ratingEl.textContent.split(' ')[0]) : null;
          const text = textEl ? textEl.textContent.trim() : '';

          if (!text || !rating) continue;

          const helpfulMatch = helpfulEl ? helpfulEl.textContent.match(/(\d+)/) : null;

          results.push({
            rating,
            text,
            date: dateEl ? dateEl.textContent.trim() : '',
            verified: !!verifiedEl,
            helpful_votes: helpfulMatch ? parseInt(helpfulMatch[1]) : 0,
          });
        } catch (e) {
          
        }
      }
      return results;
    });

    console.log(`     Scraped ${reviews.length} reviews for ${product.title.substring(0, 40)}...`);
    return reviews;
  } catch (error) {
    console.log(`     Failed to scrape reviews for ${product.asin}: ${error.message}`);
    return [];
  }
}

async function main() {
  console.log(' luggB Amazon India Scraper');
  
  console.log('  Note: Amazon may block automated scraping.');
  console.log('    If blocked, use the pre-generated dataset instead:');
  console.log('    npm run generate-data\n');

  const browser = await chromium.launch({
    headless: true,
    args: ['--disable-blink-features=AutomationControlled'],
  });

  const context = await browser.newContext({
    userAgent: pickRandom(USER_AGENTS),
    viewport: { width: 1366 + Math.floor(Math.random() * 200), height: 768 + Math.floor(Math.random() * 200) },
    locale: 'en-IN',
    geolocation: { latitude: 28.6139, longitude: 77.2090 }, 
  });

  const page = await context.newPage();
  const allData = {};

  for (const brand of BRANDS) {
    console.log(`\n Scraping: ${brand.name}`);
    
    try {
      const products = await scrapeProductListings(page, brand);
      
      for (const product of products) {
        await randomDelay(3000, 7000);
        product.reviews = await scrapeProductReviews(page, product);
      }
      
      allData[brand.name] = products;
    } catch (error) {
      console.log(`   Error scraping ${brand.name}: ${error.message}`);
      allData[brand.name] = [];
    }
  }

  await browser.close();

  const outputDir = join(__dirname, '..', 'data', 'raw');
  mkdirSync(outputDir, { recursive: true });
  
  writeFileSync(
    join(outputDir, 'scraped_data.json'),
    JSON.stringify(allData, null, 2),
    'utf-8'
  );

  console.log(`\n Raw data saved to data/raw/scraped_data.json`);
  console.log('   Run "npm run generate-data" to process this into the dashboard dataset.');
}

main().catch(err => {
  console.error(' Scraper failed:', err.message);
  console.log('\n Tip: Run "npm run generate-data" to generate a dataset without scraping.');
  process.exit(1);
});
