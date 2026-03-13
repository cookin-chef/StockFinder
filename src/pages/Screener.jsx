import { useState }  from "react";
import StockCard     from "../components/StockCard.jsx";
import StatPill      from "../components/StatPill.jsx";
import Select        from "../components/Select.jsx";
import useStocks     from "../hooks/useStocks.js";
import { CATEGORIES, CAP_RANGES } from "../constants.js";

export default function Screener() {
  const { stocks, refreshing, lastUpdated, fetchAll } = useStocks();
  const [category, setCategory] = useState("All");
  const [capRange, setCapRange] = useState("All Caps");

  const filtered = stocks.filter(s => {
    const catOk = category === "All" || s.category === category;
    if (capRange === "All Caps") return catOk;
    const range = CAP_RANGES.find(r => r.label === capRange);
    const mc    = s.marketCap;
    return catOk && (!mc || (mc >= range.min && mc < range.max));
  });

  const gainers   = filtered.filter(s => s.change != null);
  const topGainer = gainers.length
    ? gainers.reduce((a, s) => (s.change ?? -Infinity) > (a.change ?? -Infinity) ? s : a, gainers[0])
    : null;
  const avgHype = filtered.length
    ? Math.round(filtered.reduce((a, s) => a + s.hype, 0) / filtered.length)
    : 0;

  return (
    <div>
      {/* Refresh bar */}
      <div style={{ display:"flex", justifyContent:"flex-end", padding:"12px 40px 0", maxWidth:1400, margin:"0 auto" }}>
        {lastUpdated && (
          <span style={{ fontSize:11, color:"rgba(255,255,255,0.2)", fontFamily:"'DM Mono',monospace", marginRight:12 }}>
            {refreshing ? "⟳ Refreshing…" : `Updated ${lastUpdated.toLocaleTimeString()}`}
          </span>
        )}
        <button onClick={fetchAll} disabled={refreshing} style={{
          background:"rgba(0,255,163,0.08)", border:"1px solid rgba(0,255,163,0.2)",
          color:"#00ffa3", padding:"6px 14px", borderRadius:8, fontSize:12,
          cursor:refreshing ? "not-allowed" : "pointer", fontFamily:"'DM Sans',sans-serif",
        }}>↻ Refresh</button>
      </div>

      {/* Hero */}
      <div style={{ padding:"40px 40px 24px", maxWidth:1400, margin:"0 auto" }}>
        <div style={{ marginBottom:8 }}>
          <span style={{ fontSize:11, letterSpacing:2, textTransform:"uppercase", color:"#00ffa3", fontWeight:600 }}>Live Screener · AI Sector</span>
        </div>
        <h1 style={{ fontSize:42, fontWeight:700, lineHeight:1.15, fontFamily:"'DM Mono',monospace", letterSpacing:-1,
          background:"linear-gradient(90deg,#fff 60%,rgba(255,255,255,0.3))",
          WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", marginBottom:6 }}>
          AI Stocks Worth<br/>Watching
        </h1>
        <p style={{ color:"rgba(255,255,255,0.35)", fontSize:14, maxWidth:480, lineHeight:1.7 }}>
          Curated AI equities with positive cash flow, growing revenue, and genuine market momentum. No noise.
        </p>
      </div>

      {/* Stats */}
      <div style={{ padding:"0 40px 24px", maxWidth:1400, margin:"0 auto" }}>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
          <StatPill label="Stocks Listed"  value={filtered.length}  accent="#00ffa3"/>
          <StatPill label="Avg Hype Score" value={avgHype}           accent="#ffd166"/>
          {topGainer && <StatPill label="Top Gainer" value={`${topGainer.ticker} +${(topGainer.change ?? 0).toFixed(2)}%`} accent="#00b4d8"/>}
          <StatPill label="Data Source" value="Massive.com" accent="#a29bfe"/>
        </div>
      </div>

      {/* Filters */}
      <div style={{ padding:"0 40px 20px", maxWidth:1400, margin:"0 auto", display:"flex", gap:12, alignItems:"center", flexWrap:"wrap" }}>
        <Select value={category} onChange={setCategory} options={CATEGORIES}/>
        <Select value={capRange} onChange={setCapRange} options={CAP_RANGES.map(r => ({ value:r.label, label:r.label }))}/>
        <div style={{ marginLeft:"auto", fontSize:12, color:"rgba(255,255,255,0.25)", fontFamily:"'DM Mono',monospace" }}>
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ padding:"0 40px 24px", maxWidth:1400, margin:"0 auto" }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} style={{
              padding:"7px 16px", borderRadius:20, fontSize:12, cursor:"pointer",
              fontFamily:"'DM Sans',sans-serif", fontWeight:500, transition:"all 0.15s",
              background:category === cat ? "#00ffa3" : "rgba(255,255,255,0.04)",
              border:`1px solid ${category === cat ? "#00ffa3" : "rgba(255,255,255,0.08)"}`,
              color:category === cat ? "#0a0a0f" : "rgba(255,255,255,0.45)",
            }}>{cat}</button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div style={{ padding:"0 40px 80px", maxWidth:1400, margin:"0 auto" }}>
        {stocks.length === 0 && refreshing ? (
          <div style={{ textAlign:"center", color:"rgba(255,255,255,0.2)", padding:"60px 0", fontSize:14 }}>Fetching live data…</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:"center", color:"rgba(255,255,255,0.2)", padding:"60px 0", fontSize:14 }}>No stocks match your filters.</div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:16 }}>
            {filtered.map((s, i) => <StockCard key={s.ticker} stock={s} idx={i}/>)}
          </div>
        )}
      </div>
    </div>
  );
}
