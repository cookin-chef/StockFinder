// Vercel Serverless Function
// Reads stocks.json, fetches live data from Massive.com, returns enriched list
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const API_KEY = process.env.POLYGON_API_KEY;
const BASE    = "https://api.polygon.io";

// Fallback stock list in case file read fails on Vercel
const FALLBACK_STOCKS = [
  { ticker:"SOUN", name:"SoundHound AI",       category:"AI Infrastructure", hype:94 },
  { ticker:"BBAI", name:"BigBear.ai",           category:"AI Infrastructure", hype:78 },
  { ticker:"IREN", name:"Iris Energy",          category:"AI Infrastructure", hype:87 },
  { ticker:"DOCN", name:"DigitalOcean",         category:"AI Infrastructure", hype:72 },
  { ticker:"NVEI", name:"Nuvei Corp",           category:"AI Fintech",        hype:71 },
  { ticker:"CWAN", name:"Clearwater Analytics", category:"AI Fintech",        hype:74 },
  { ticker:"RDDT", name:"Reddit Inc",           category:"AI Data",           hype:96 },
  { ticker:"DUOL", name:"Duolingo",             category:"AI Applications",   hype:89 },
  { ticker:"GTLB", name:"GitLab",               category:"AI Applications",   hype:84 },
  { ticker:"HIMS", name:"Hims & Hers",          category:"AI Health",         hype:91 },
  { ticker:"RXRX", name:"Recursion Pharma",     category:"AI Health",         hype:85 },
  { ticker:"AMBA", name:"Ambarella",            category:"AI Chips",          hype:80 },
  { ticker:"ACHR", name:"Archer Aviation",      category:"AI Mobility",       hype:93 },
  { ticker:"JOBY", name:"Joby Aviation",        category:"AI Mobility",       hype:88 },
];

function loadStocks() {
  // Try multiple paths — Vercel serverless has a different cwd than local
  const candidates = [
    path.join(process.cwd(), "stocks.json"),
    path.join(__dirname, "../stocks.json"),
    path.join(__dirname, "../../stocks.json"),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf-8"));
    } catch {}
  }
  return FALLBACK_STOCKS;
}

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
        marketCap:   r.market_cap  ? r.market_cap / 1e9 : null,
        description: r.description || null,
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
        revenue:  ic?.revenues?.value      || null,
        cashFlow: cf?.net_cash_flow?.value || null,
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
    const stocks   = loadStocks();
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
          price:           snap?.price          ?? null,
          change:          snap?.change         ?? null,
          volume:          snap?.volume         ?? null,
          marketCap:       details?.marketCap   ?? null,
          description:     details?.description ?? null,
          revenue,
          cashFlow,
          spark,
          positiveCashFlow: financials?.cashFlow ? financials.cashFlow > 0 : null,
        };
      })
    );
    return res.status(200).json(enriched);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch stocks", detail: err.message });
  }
}
