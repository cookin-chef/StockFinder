import SparkLine from "./SparkLine.jsx";
import HypeBar   from "./HypeBar.jsx";
import { fmtB, fmtRev, fmtPrice } from "../utils.js";

export default function StockCard({ stock, idx }) {
  const isPos   = (stock.change ?? 0) >= 0;
  const loading = stock.price === null && stock.marketCap === null;

  return (
    <div className="stock-card" style={{
      animationDelay:`${idx * 60}ms`,
      background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)",
      borderRadius:16, padding:"20px 22px", display:"flex", flexDirection:"column", gap:14,
      transition:"transform 0.2s, box-shadow 0.2s, border-color 0.2s",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow="0 12px 40px rgba(0,0,0,0.4)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.14)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; }}
    >
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontFamily:"'DM Mono',monospace", fontSize:16, fontWeight:600, color:"#fff", letterSpacing:1 }}>{stock.ticker}</span>
            <span style={{ fontSize:10, fontWeight:600, letterSpacing:0.5, padding:"2px 8px", borderRadius:20,
              background:"rgba(255,255,255,0.06)", color:"rgba(255,255,255,0.45)" }}>{stock.category}</span>
          </div>
          <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)", marginTop:2 }}>{stock.name}</div>
        </div>
        <div style={{ textAlign:"right" }}>
          {loading
            ? <div style={{ fontSize:12, color:"rgba(255,255,255,0.2)", fontFamily:"'DM Mono',monospace" }}>Loading…</div>
            : <>
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:18, fontWeight:600, color:"#fff" }}>{fmtPrice(stock.price)}</div>
                <div style={{ fontSize:12, color:isPos?"#00ffa3":"#ff6b6b", fontFamily:"'DM Mono',monospace" }}>
                  {stock.change != null ? `${isPos?"▲":"▼"} ${Math.abs(stock.change).toFixed(2)}%` : "—"}
                </div>
              </>
          }
        </div>
      </div>

      <div style={{ margin:"0 -4px" }}><SparkLine data={stock.spark} change={stock.change}/></div>

      {stock.description && (
        <p style={{ fontSize:12, color:"rgba(255,255,255,0.4)", lineHeight:1.6, margin:0,
          display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
          {stock.description}
        </p>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
        {[
          { label:"Mkt Cap",   val: fmtB(stock.marketCap)   },
          { label:"Revenue",   val: fmtRev(stock.revenue)   },
          { label:"Cash Flow", val: fmtRev(stock.cashFlow)  },
        ].map(s => (
          <div key={s.label} style={{ textAlign:"center", background:"rgba(255,255,255,0.04)", borderRadius:8, padding:"8px 4px" }}>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", marginBottom:2 }}>{s.label}</div>
            <div style={{ fontSize:12, fontWeight:600, color:"rgba(255,255,255,0.85)", fontFamily:"'DM Mono',monospace" }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div>
        <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)", letterSpacing:0.5, textTransform:"uppercase", marginBottom:5 }}>Hype Score</div>
        <HypeBar value={stock.hype}/>
      </div>
    </div>
  );
}
