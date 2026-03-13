import { useState }  from "react";
import SignalCard     from "../components/SignalCard.jsx";
import StatPill      from "../components/StatPill.jsx";
import useSignals    from "../hooks/useSignals.js";
import { SIGNAL_META } from "../constants.js";

const FILTERS = [
  { key:"All",            label:"All Signals"       },
  { key:"volume_spike",   label:"⚡ Volume Spikes"  },
  { key:"news_momentum",  label:"📰 News Momentum"  },
  { key:"insider_buying", label:"🐋 Insider Buying" },
];

export default function Signals() {
  const { data, loading, lastUpdated, load } = useSignals();
  const [filter, setFilter] = useState("All");

  const signals  = data?.signals || [];
  const filtered = filter === "All" ? signals : signals.filter(s => s.signal === filter);

  const counts = {
    volume_spike:   signals.filter(s => s.signal === "volume_spike").length,
    news_momentum:  signals.filter(s => s.signal === "news_momentum").length,
    insider_buying: signals.filter(s => s.signal === "insider_buying").length,
  };

  return (
    <div>
      {/* Rescan bar */}
      <div style={{ display:"flex", justifyContent:"flex-end", padding:"12px 40px 0", maxWidth:1200, margin:"0 auto" }}>
        {lastUpdated && (
          <span style={{ fontSize:11, color:"rgba(255,255,255,0.2)", fontFamily:"'DM Mono',monospace", marginRight:12 }}>
            {loading ? "⟳ Scanning…" : `Scanned ${lastUpdated.toLocaleTimeString()}`}
          </span>
        )}
        <button onClick={load} disabled={loading} style={{
          background:"rgba(0,255,163,0.08)", border:"1px solid rgba(0,255,163,0.2)",
          color:"#00ffa3", padding:"6px 14px", borderRadius:8, fontSize:12,
          cursor:loading ? "not-allowed" : "pointer", fontFamily:"'DM Sans',sans-serif",
        }}>↻ Rescan</button>
      </div>

      {/* Hero */}
      <div style={{ padding:"40px 40px 24px", maxWidth:1200, margin:"0 auto" }}>
        <div style={{ marginBottom:8 }}>
          <span style={{ fontSize:11, letterSpacing:2, textTransform:"uppercase", color:"#ffd166", fontWeight:600 }}>Early Detection · AI Universe</span>
        </div>
        <h1 style={{ fontSize:42, fontWeight:700, lineHeight:1.15, fontFamily:"'DM Mono',monospace", letterSpacing:-1,
          background:"linear-gradient(90deg,#fff 60%,rgba(255,255,255,0.3))",
          WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", marginBottom:6 }}>
          Signals Before<br/>The Crowd
        </h1>
        <p style={{ color:"rgba(255,255,255,0.35)", fontSize:14, maxWidth:480, lineHeight:1.7 }}>
          Scanning {data?.scanned || 40}+ AI stocks for unusual volume, news surges, and insider activity.
        </p>
      </div>

      {/* Stats */}
      <div style={{ padding:"0 40px 24px", maxWidth:1200, margin:"0 auto" }}>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
          <StatPill label="Signals Found"   value={loading ? "…" : signals.length}        accent="#00ffa3"/>
          <StatPill label="Volume Spikes"   value={loading ? "…" : counts.volume_spike}   accent="#ffd166"/>
          <StatPill label="News Surges"     value={loading ? "…" : counts.news_momentum}  accent="#00b4d8"/>
          <StatPill label="Insider Filings" value={loading ? "…" : counts.insider_buying} accent="#a29bfe"/>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ padding:"0 40px 24px", maxWidth:1200, margin:"0 auto" }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
          {FILTERS.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)} style={{
              padding:"7px 16px", borderRadius:20, fontSize:12, cursor:"pointer",
              fontFamily:"'DM Sans',sans-serif", fontWeight:500, transition:"all 0.15s",
              background:filter === f.key ? "#ffd166" : "rgba(255,255,255,0.04)",
              border:`1px solid ${filter === f.key ? "#ffd166" : "rgba(255,255,255,0.08)"}`,
              color:filter === f.key ? "#0a0a0f" : "rgba(255,255,255,0.45)",
            }}>{f.label}</button>
          ))}
          <span style={{ marginLeft:"auto", fontSize:12, color:"rgba(255,255,255,0.2)", fontFamily:"'DM Mono',monospace" }}>
            {filtered.length} signal{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Signal cards */}
      <div style={{ padding:"0 40px 80px", maxWidth:1200, margin:"0 auto" }}>
        {loading ? (
          <div style={{ textAlign:"center", padding:"80px 0" }}>
            <div style={{ fontSize:14, color:"rgba(255,255,255,0.3)", marginBottom:8 }}>Scanning AI universe…</div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.15)" }}>Checking volume, news, and SEC filings</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:"center", color:"rgba(255,255,255,0.2)", padding:"60px 0", fontSize:14 }}>
            No signals detected right now. Try rescanning.
          </div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))", gap:12 }}>
            {filtered.map((s, i) => <SignalCard key={`${s.ticker}-${s.signal}`} signal={s} idx={i}/>)}
          </div>
        )}
      </div>
    </div>
  );
}
