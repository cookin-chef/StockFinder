// Vercel Serverless Function — API key never exposed to browser
const API_KEY = process.env.POLYGON_API_KEY;
const BASE = "https://api.polygon.io";

async function fetchSnapshot(ticker) {
  const res = await fetch(`${BASE}/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}?apiKey=${API_KEY}`);
  const data = await res.json();
  if (data?.ticker) {
    const t = data.ticker;
    return {
      price: t.day?.c || t.prevDay?.c || null,
      change: t.todaysChangePerc || null,
    };
  }
  return null;
}

async function fetchDetails(ticker) {
  const res = await fetch(`${BASE}/v3/reference/tickers/${ticker}?apiKey=${API_KEY}`);
  const data = await res.json();
  if (data?.results) {
    const mc = data.results.market_cap;
    return { marketCap: mc ? mc / 1e9 : null };
  }
  return null;
}

async function fetchSpark(ticker) {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 14);
  const fmt = d => d.toISOString().split("T")[0];
  const res = await fetch(`${BASE}/v2/aggs/ticker/${ticker}/range/1/day/${fmt(from)}/${fmt(to)}?adjusted=true&sort=asc&limit=10&apiKey=${API_KEY}`);
  const data = await res.json();
  if (data?.results?.length) return data.results.map(r => r.c);
  return null;
}

export default async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const { ticker } = req.query;
  if (!ticker) return res.status(400).json({ error: "ticker required" });

  try {
    const [snap, details, spark] = await Promise.all([
      fetchSnapshot(ticker),
      fetchDetails(ticker),
      fetchSpark(ticker),
    ]);

    return res.status(200).json({
      ticker,
      price: snap?.price ?? null,
      change: snap?.change ?? null,
      marketCap: details?.marketCap ?? null,
      spark: spark ?? null,
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch data", detail: err.message });
  }
}
