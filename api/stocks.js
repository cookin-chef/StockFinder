// Vercel Serverless Function
// Reads stocks.json, fetches live data from Massive.com, returns enriched list
import fs from "fs";
import path from "path";

const API_KEY = process.env.POLYGON_API_KEY;
const BASE    = "https://api.polygon.io";

async function fetchSnapshot(ticker) {
  try {
    const res  = await fetch(`${BASE}/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}?apiKey=${API_KEY}`);
    const data = await res.json();
    if (data?.ticker) {
      const t = data.ticker;
      return {
        price:  t.day?.c  || t.prevDay?.c  || null,
        change: t.todaysChangePerc          || null,
        volume: t.day?.v  || t.prevDay?.v  || null,
      };
    }
  } catch {}
  return null;
}

async function fetchDetails(ticker) {
  try {
    const res  = await fetch(`${BASE}/v3/reference/tickers/${ticker}?apiKey=${API_KEY}`);
    const data = await res.json();
    if (data?.results) {
      const r = data.results;
      return {
        marketCap:   r.market_cap   ? r.market_cap / 1e9 : null,
        description: r.description  || null,
      };
    }
  } catch {}
  return null;
}

async function fetchFinancials(ticker) {
  try {
    const res  = await fetch(`${BASE}/vX/reference/financials?ticker=${ticker}&limit=1&apiKey=${API_KEY}`);
    const data = await res.json();
    if (data?.results?.length) {
      const f  = data.results[0];
      const ic = f.financials?.income_statement;
      const cf = f.financials?.cash_flow_statement;
      return {
        revenue:   ic?.revenues?.value             || null,
        cashFlow:  cf?.net_cash_flow?.value        || null,
      };
    }
  } catch {}
  return null;
}

async function fetchSpark(ticker) {
  try {
    const to   = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 14);
    const fmt  = d => d.toISOString().split("T")[0];
    const res  = await fetch(`${BASE}/v2/aggs/ticker/${ticker}/range/1/day/${fmt(from)}/${fmt(to)}?adjusted=true&sort=asc&limit=10&apiKey=${API_KEY}`);
    const data = await res.json();
    if (data?.results?.length) return data.results.map(r => r.c);
  } catch {}
  return null;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    // Read stocks.json from project root
    const jsonPath = path.join(process.cwd(), "stocks.json");
    const stocks   = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));

    // Fetch all live data in parallel
    const enriched = await Promise.all(
      stocks.map(async (s) => {
        const [snap, details, financials, spark] = await Promise.all([
          fetchSnapshot(s.ticker),
          fetchDetails(s.ticker),
          fetchFinancials(s.ticker),
          fetchSpark(s.ticker),
        ]);

        const revenue  = financials?.revenue  ? Math.round(Math.abs(financials.revenue)  / 1e6) : null;
        const cashFlow = financials?.cashFlow ? Math.round(Math.abs(financials.cashFlow) / 1e6) : null;

        return {
          ...s,
          price:       snap?.price       ?? null,
          change:      snap?.change      ?? null,
          volume:      snap?.volume      ?? null,
          marketCap:   details?.marketCap   ?? null,
          description: details?.description ?? null,
          revenue,
          cashFlow,
          spark,
          // positive cash flow flag
          positiveCashFlow: financials?.cashFlow ? financials.cashFlow > 0 : null,
        };
      })
    );

    return res.status(200).json(enriched);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch stocks", detail: err.message });
  }
}
