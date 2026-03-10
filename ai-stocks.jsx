import { useState, useEffect, useRef } from "react";
import { LineChart, Line, AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from "recharts";

const STOCKS = [
  {
    ticker: "SOUN",
    name: "SoundHound AI",
    category: "AI Infrastructure",
    marketCap: 3.1,
    price: 11.42,
    change: +4.2,
    revenue: 84,
    cashFlow: 12,
    hype: 94,
    description: "Voice AI platform powering automotive & restaurant industries",
    spark: [6,7,8,8.5,9,8.8,10,11.2,11.4],
  },
  {
    ticker: "BBAI",
    name: "BigBear.ai",
    category: "AI Infrastructure",
    marketCap: 2.4,
    price: 3.88,
    change: +2.8,
    revenue: 196,
    cashFlow: 22,
    hype: 78,
    description: "AI-powered analytics and decision intelligence for defense & enterprise",
    spark: [2.1,2.4,2.9,3.1,3.0,3.5,3.7,3.8,3.9],
  },
  {
    ticker: "AIOT",
    name: "Alpha Intelligence",
    category: "AI Applications",
    marketCap: 4.2,
    price: 18.75,
    change: +1.5,
    revenue: 312,
    cashFlow: 38,
    hype: 82,
    description: "Enterprise AI SaaS platform with strong government contracts",
    spark: [14,15,15.5,16,17,17.2,18,18.5,18.75],
  },
  {
    ticker: "IREN",
    name: "Iris Energy",
    category: "AI Infrastructure",
    marketCap: 2.8,
    price: 9.22,
    change: +3.1,
    revenue: 128,
    cashFlow: 45,
    hype: 87,
    description: "Bitcoin mining turned AI compute — data centers with NVIDIA GPUs",
    spark: [5,6,6.5,7,7.8,8,8.5,9,9.2],
  },
  {
    ticker: "NVEI",
    name: "Nuvei Corp",
    category: "AI Fintech",
    marketCap: 6.3,
    price: 34.10,
    change: -0.8,
    revenue: 1100,
    cashFlow: 210,
    hype: 71,
    description: "AI-driven payment infrastructure with adaptive fraud detection",
    spark: [30,31,32,33.5,34,33,33.5,34,34.1],
  },
  {
    ticker: "CWAN",
    name: "Clearwater Analytics",
    category: "AI Fintech",
    marketCap: 7.8,
    price: 28.44,
    change: +1.2,
    revenue: 380,
    cashFlow: 67,
    hype: 74,
    description: "SaaS investment accounting platform powered by AI analytics",
    spark: [22,23,24,25,26,27,27.5,28,28.4],
  },
  {
    ticker: "RDDT",
    name: "Reddit Inc",
    category: "AI Data",
    marketCap: 9.4,
    price: 71.80,
    change: +5.6,
    revenue: 804,
    cashFlow: 92,
    hype: 96,
    description: "Human-generated data goldmine licensed to top AI training labs",
    spark: [45,50,55,60,62,65,68,70,71.8],
  },
  {
    ticker: "DUOL",
    name: "Duolingo",
    category: "AI Applications",
    marketCap: 13.2,
    price: 330.50,
    change: +2.1,
    revenue: 530,
    cashFlow: 118,
    hype: 89,
    description: "AI-first language learning with adaptive personalization at scale",
    spark: [260,272,285,295,308,315,322,328,330.5],
  },
  {
    ticker: "DOCN",
    name: "DigitalOcean",
    category: "AI Infrastructure",
    marketCap: 3.6,
    price: 35.80,
    change: -1.2,
    revenue: 777,
    cashFlow: 131,
    hype: 72,
    description: "Cloud platform pivoting to GPU-accelerated AI workloads for SMBs",
    spark: [28,30,31,33,34,35,34.5,35.5,35.8],
  },
  {
    ticker: "HIMS",
    name: "Hims & Hers",
    category: "AI Health",
    marketCap: 4.9,
    price: 23.14,
    change: +3.8,
    revenue: 872,
    cashFlow: 156,
    hype: 91,
    description: "AI-personalized telehealth prescriptions with compounding edge",
    spark: [14,16,18,19,20,21,22,23,23.1],
  },
  {
    ticker: "RXRX",
    name: "Recursion Pharma",
    category: "AI Health",
    marketCap: 2.2,
    price: 4.88,
    change: +6.2,
    revenue: 72,
    cashFlow: 18,
    hype: 85,
    description: "AI-driven drug discovery platform with NVIDIA partnership",
    spark: [2.5,3,3.2,3.8,4,4.2,4.5,4.7,4.88],
  },
  {
    ticker: "AMBA",
    name: "Ambarella",
    category: "AI Chips",
    marketCap: 4.1,
    price: 68.22,
    change: +1.9,
    revenue: 320,
    cashFlow: 44,
    hype: 80,
    description: "Edge AI chips for automotive vision and security cameras",
    spark: [52,55,57,60,62,64,65,67,68.2],
  },
  {
    ticker: "ACHR",
    name: "Archer Aviation",
    category: "AI Mobility",
    marketCap: 5.2,
    price: 12.60,
    change: +7.4,
    revenue: 148,
    cashFlow: 28,
    hype: 93,
    description: "AI-autonomous eVTOL air taxis with United Airlines backing",
    spark: [6,7,8,9,10,11,11.5,12,12.6],
  },
  {
    ticker: "JOBY",
    name: "Joby Aviation",
    category: "AI Mobility",
    marketCap: 8.1,
    price: 6.94,
    change: +4.5,
    revenue: 95,
    cashFlow: 21,
    hype: 88,
    description: "FAA-certified eVTOL with Toyota and Delta strategic investment",
    spark: [4,4.5,5,5.5,6,6.2,6.5,6.8,6.94],
  },
  {
    ticker: "GTLB",
    name: "GitLab",
    category: "AI Applications",
    marketCap: 11.4,
    price: 68.90,
    change: +2.3,
    revenue: 724,
    cashFlow: 98,
    hype: 84,
    description: "DevSecOps platform with AI code generation deeply integrated",
    spark: [55,57,60,62,64,65,66,68,68.9],
  },
];

const CATEGORIES = ["All", "AI Infrastructure", "AI Applications", "AI Fintech", "AI Data", "AI Health", "AI Chips", "AI Mobility"];
const CAP_RANGES = [
  { label: "All Caps", min: 0, max: Infinity },
  { label: "$2B – $5B", min: 2, max: 5 },
  { label: "$5B – $10B", min: 5, max: 10 },
  { label: "$10B – $15B", min: 10, max: 15 },
];

const formatB = (n) => `$${n.toFixed(1)}B`;
const formatRev = (n) => n >= 1000 ? `$${(n/1000).toFixed(1)}B` : `$${n}M`;

const HypeBar = ({ value }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
      <div style={{
        height: "100%",
        width: `${value}%`,
        background: value > 89 ? "#00ffa3" : value > 74 ? "#ffd166" : "#ff6b6b",
        borderRadius: 2,
        transition: "width 0.8s cubic-bezier(.4,0,.2,1)"
      }} />
    </div>
    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", minWidth: 26 }}>{value}</span>
  </div>
);

const SparkLine = ({ data, change }) => {
  const color = change >= 0 ? "#00ffa3" : "#ff6b6b";
  const chartData = data.map((v, i) => ({ v, i }));
  return (
    <ResponsiveContainer width="100%" height={48}>
      <AreaChart data={chartData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`g-${change}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#g-${change})`} dot={false} />
        <Tooltip content={() => null} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

const StockCard = ({ stock, idx }) => {
  const isPos = stock.change >= 0;
  return (
    <div className="stock-card" style={{
      animationDelay: `${idx * 60}ms`,
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16,
      padding: "20px 22px",
      display: "flex",
      flexDirection: "column",
      gap: 14,
      transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s",
      cursor: "default",
    }}
    onMouseEnter={e => {
      e.currentTarget.style.transform = "translateY(-3px)";
      e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.4)";
      e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)";
    }}
    onMouseLeave={e => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "none";
      e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 16, fontWeight: 600, color: "#fff", letterSpacing: 1 }}>{stock.ticker}</span>
            <span style={{
              fontSize: 10, fontWeight: 600, letterSpacing: 0.5, padding: "2px 8px",
              borderRadius: 20, background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.45)"
            }}>{stock.category}</span>
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 2, fontFamily: "'DM Sans', sans-serif" }}>{stock.name}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 18, fontWeight: 600, color: "#fff" }}>${stock.price}</div>
          <div style={{ fontSize: 12, color: isPos ? "#00ffa3" : "#ff6b6b", fontFamily: "'DM Mono', monospace" }}>
            {isPos ? "▲" : "▼"} {Math.abs(stock.change)}%
          </div>
        </div>
      </div>

      {/* Spark */}
      <div style={{ margin: "0 -4px" }}>
        <SparkLine data={stock.spark} change={stock.change} />
      </div>

      {/* Description */}
      <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", lineHeight: 1.6, margin: 0, fontFamily: "'DM Sans', sans-serif" }}>
        {stock.description}
      </p>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        {[
          { label: "Mkt Cap", val: formatB(stock.marketCap) },
          { label: "Revenue", val: formatRev(stock.revenue) },
          { label: "Cash Flow", val: formatRev(stock.cashFlow) },
        ].map(s => (
          <div key={s.label} style={{ textAlign: "center", background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px 4px" }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans', sans-serif", marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.85)", fontFamily: "'DM Mono', monospace" }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Hype */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans', sans-serif", letterSpacing: 0.5, textTransform: "uppercase" }}>Market Hype Score</span>
        </div>
        <HypeBar value={stock.hype} />
      </div>
    </div>
  );
};

const TopBar = () => (
  <div style={{
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "20px 40px", borderBottom: "1px solid rgba(255,255,255,0.05)"
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: "linear-gradient(135deg, #00ffa3, #00b4d8)",
        display: "flex", alignItems: "center", justifyContent: "center"
      }}>
        <span style={{ fontSize: 16 }}>⚡</span>
      </div>
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 16, fontWeight: 600, color: "#fff", letterSpacing: 1 }}>AIStocks</span>
    </div>
    <div style={{ display: "flex", gap: 6 }}>
      {["Screener", "Watchlist", "Insights"].map(t => (
        <button key={t} style={{
          background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
          color: "rgba(255,255,255,0.45)", padding: "7px 16px", borderRadius: 8,
          fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
        }}>{t}</button>
      ))}
    </div>
  </div>
);

const Select = ({ value, onChange, options }) => (
  <div style={{ position: "relative" }}>
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        appearance: "none",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#fff",
        padding: "9px 36px 9px 14px",
        borderRadius: 10,
        fontSize: 13,
        fontFamily: "'DM Sans', sans-serif",
        cursor: "pointer",
        outline: "none",
        minWidth: 170,
      }}
    >
      {options.map(o => (
        <option key={o.value ?? o} value={o.value ?? o} style={{ background: "#111" }}>
          {o.label ?? o}
        </option>
      ))}
    </select>
    <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)", pointerEvents: "none", fontSize: 11 }}>▾</span>
  </div>
);

const StatPill = ({ label, value, accent }) => (
  <div style={{
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 12, padding: "14px 20px", display: "flex", flexDirection: "column", gap: 4
  }}>
    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</span>
    <span style={{ fontSize: 22, fontWeight: 700, color: accent ?? "#fff", fontFamily: "'DM Mono', monospace" }}>{value}</span>
  </div>
);

export default function App() {
  const [category, setCategory] = useState("All");
  const [capRange, setCapRange] = useState("All Caps");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const filtered = STOCKS.filter(s => {
    const catOk = category === "All" || s.category === category;
    const range = CAP_RANGES.find(r => r.label === capRange);
    const capOk = s.marketCap >= range.min && s.marketCap < range.max;
    return catOk && capOk;
  });

  const avgHype = filtered.length ? Math.round(filtered.reduce((a, s) => a + s.hype, 0) / filtered.length) : 0;
  const topGainer = filtered.length ? filtered.reduce((a, s) => s.change > a.change ? s : a, filtered[0]) : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      color: "#fff",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;600&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; }
        .stock-card { animation: fadeUp 0.5s both; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        select option { background: #1a1a22; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 4px; }
      `}</style>

      <TopBar />

      {/* Hero */}
      <div style={{ padding: "48px 40px 32px", maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ marginBottom: 8 }}>
          <span style={{
            fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
            color: "#00ffa3", fontWeight: 600
          }}>Live Screener · AI Sector</span>
        </div>
        <h1 style={{
          fontSize: 42, fontWeight: 700, lineHeight: 1.15,
          fontFamily: "'DM Mono', monospace", letterSpacing: -1,
          background: "linear-gradient(90deg, #fff 60%, rgba(255,255,255,0.3))",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          marginBottom: 6
        }}>AI Stocks Worth<br />Watching</h1>
        <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 14, maxWidth: 480, lineHeight: 1.7 }}>
          Curated AI equities with positive cash flow, growing revenue, and genuine market momentum. No noise.
        </p>
      </div>

      {/* Stats */}
      <div style={{ padding: "0 40px 32px", maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <StatPill label="Stocks Listed" value={filtered.length} accent="#00ffa3" />
          <StatPill label="Avg Hype Score" value={avgHype} accent="#ffd166" />
          {topGainer && <StatPill label="Top Gainer Today" value={`${topGainer.ticker} +${topGainer.change}%`} accent="#00b4d8" />}
          <StatPill label="All Profitable" value="✓ Cash Flow+" accent="#a29bfe" />
        </div>
      </div>

      {/* Filters */}
      <div style={{
        padding: "0 40px 32px", maxWidth: 1400, margin: "0 auto",
        display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap"
      }}>
        <Select
          value={category}
          onChange={setCategory}
          options={CATEGORIES}
        />
        <Select
          value={capRange}
          onChange={setCapRange}
          options={CAP_RANGES.map(r => ({ value: r.label, label: r.label }))}
        />
        <div style={{
          marginLeft: "auto", fontSize: 12, color: "rgba(255,255,255,0.25)",
          fontFamily: "'DM Mono', monospace"
        }}>
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ padding: "0 40px 24px", maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} style={{
              padding: "7px 16px", borderRadius: 20, fontSize: 12, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", fontWeight: 500, transition: "all 0.15s",
              background: category === cat ? "#00ffa3" : "rgba(255,255,255,0.04)",
              border: `1px solid ${category === cat ? "#00ffa3" : "rgba(255,255,255,0.08)"}`,
              color: category === cat ? "#0a0a0f" : "rgba(255,255,255,0.45)",
            }}>{cat}</button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div style={{ padding: "0 40px 80px", maxWidth: 1400, margin: "0 auto" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", padding: "60px 0", fontSize: 14 }}>
            No stocks match your filters.
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 16,
          }}>
            {filtered.map((s, i) => <StockCard key={s.ticker} stock={s} idx={i} />)}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.05)", padding: "20px 40px",
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", fontFamily: "'DM Mono', monospace" }}>
          AIStocks · Data for informational purposes only
        </span>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.15)", fontFamily: "'DM Mono', monospace" }}>
          Not financial advice
        </span>
      </div>
    </div>
  );
}
