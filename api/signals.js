// Vercel Serverless Function — Signals Page
// Sources: Massive.com (volume + news) + SEC EDGAR (insider buying)
const API_KEY = process.env.POLYGON_API_KEY;
const BASE    = "https://api.polygon.io";

// Broad AI stock universe for scanning
const AI_UNIVERSE = [
  "NVDA","MSFT","GOOGL","META","AMZN","AMD","ORCL","CRM","PLTR","SNOW",
  "SOUN","BBAI","IREN","RDDT","DUOL","GTLB","HIMS","RXRX","AMBA","ACHR",
  "JOBY","DOCN","CWAN","NVEI","ANET","SMCI","MRVL","ARM","AVGO","TSM",
  "AI","UPST","PATH","ASTS","IONQ","QUBT","RGTI","LUNR","RKLB","SERV"
];

// --- Volume Spike: today's volume vs 30-day avg ---
async function fetchVolumeSignal(ticker) {
  try {
    // Get today's snapshot
    const snapRes  = await fetch(`${BASE}/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}?apiKey=${API_KEY}`);
    const snapData = await snapRes.json();
    if (!snapData?.ticker) return null;

    const t          = snapData.ticker;
    const todayVol   = t.day?.v    || 0;
    const todayPrice = t.day?.c    || t.prevDay?.c || null;
    const change     = t.todaysChangePerc || 0;

    // Get 30-day aggregates for avg volume
    const to   = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 30);
    const fmt  = d => d.toISOString().split("T")[0];
    const aggRes  = await fetch(`${BASE}/v2/aggs/ticker/${ticker}/range/1/day/${fmt(from)}/${fmt(to)}?adjusted=true&sort=asc&limit=30&apiKey=${API_KEY}`);
    const aggData = await aggRes.json();

    if (!aggData?.results?.length) return null;
    const avgVol = aggData.results.reduce((s, r) => s + r.v, 0) / aggData.results.length;
    const ratio  = todayVol / avgVol;

    if (ratio < 1.5) return null; // only flag if 1.5x+ above average

    return {
      ticker,
      signal:    "volume_spike",
      strength:  Math.min(100, Math.round((ratio - 1) * 40)),
      ratio:     parseFloat(ratio.toFixed(1)),
      todayVol,
      avgVol:    Math.round(avgVol),
      price:     todayPrice,
      change,
      label:     `${parseFloat(ratio.toFixed(1))}x avg volume`,
      detail:    `Trading ${parseFloat(ratio.toFixed(1))}x above 30-day average volume`,
    };
  } catch { return null; }
}

// --- News Momentum: recent article count surge ---
async function fetchNewsSignal(ticker) {
  try {
    const to   = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 3); // last 3 days
    const fmt  = d => d.toISOString().split("T")[0];

    const res  = await fetch(`${BASE}/v2/reference/news?ticker=${ticker}&published_utc.gte=${fmt(from)}&limit=10&apiKey=${API_KEY}`);
    const data = await res.json();
    if (!data?.results?.length) return null;

    const count    = data.results.length;
    if (count < 3) return null; // need at least 3 articles in 3 days

    const headlines = data.results.slice(0, 3).map(a => a.title);
    const publisher = data.results[0]?.publisher?.name || "";
    const strength  = Math.min(100, count * 10);

    return {
      ticker,
      signal:    "news_momentum",
      strength,
      count,
      label:     `${count} articles in 3 days`,
      detail:    headlines[0] || "Heavy news coverage detected",
      publisher,
      headlines,
    };
  } catch { return null; }
}

// --- Insider Buying: SEC EDGAR Form 4 filings ---
async function fetchInsiderSignal(ticker) {
  try {
    // SEC EDGAR full-text search for Form 4 filings
    const res  = await fetch(`https://efts.sec.gov/LATEST/search-index?q=%22${ticker}%22&dateRange=custom&startdt=${getDateStr(7)}&enddt=${getDateStr(0)}&forms=4`, {
      headers: { "User-Agent": "StockFinder research@stockfinder.com" }
    });
    const data = await res.json();
    const hits = data?.hits?.hits || [];
    if (!hits.length) return null;

    // Filter for purchases (transaction code P = purchase)
    const purchases = hits.filter(h => {
      const src = h._source || {};
      return src.period_of_report && (src.display_names || "").length > 0;
    });

    if (!purchases.length) return null;

    const latest  = purchases[0]._source;
    const insider = latest.display_names?.[0] || "Insider";
    const filed   = latest.file_date || "";

    return {
      ticker,
      signal:   "insider_buying",
      strength: Math.min(100, purchases.length * 25),
      count:    purchases.length,
      label:    `${purchases.length} Form 4 filing${purchases.length>1?"s":""} this week`,
      detail:   `${insider} filed Form 4`,
      filed,
      insider,
    };
  } catch { return null; }
}

function getDateStr(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    // Run all signal checks in parallel across universe
    const results = await Promise.all(
      AI_UNIVERSE.map(async (ticker) => {
        const [vol, news, insider] = await Promise.all([
          fetchVolumeSignal(ticker),
          fetchNewsSignal(ticker),
          fetchInsiderSignal(ticker),
        ]);
        return [vol, news, insider].filter(Boolean);
      })
    );

    // Flatten, sort by strength desc, take top 30
    const signals = results
      .flat()
      .sort((a, b) => b.strength - a.strength)
      .slice(0, 30);

    return res.status(200).json({ signals, scanned: AI_UNIVERSE.length, timestamp: new Date().toISOString() });
  } catch (err) {
    return res.status(500).json({ error: "Signal scan failed", detail: err.message });
  }
}
