import { useState } from "react";
import { SIGNAL_META } from "../constants.js";

export default function SignalCard({ signal, idx }) {
  const [open, setOpen] = useState(false);
  const meta   = SIGNAL_META[signal.signal] || { icon:"•", color:"#fff", label: signal.signal };
  const isPos  = (signal.change ?? 0) >= 0;

  return (
    <div className="stock-card" style={{
      animationDelay:`${idx * 40}ms`,
      background:"rgba(255,255,255,0.03)", borderRadius:12, padding:"16px 20px",
      border:`1px solid rgba(255,255,255,0.07)`, borderLeft:`3px solid ${meta.color}`,
      cursor:"pointer", transition:"transform 0.2s, box-shadow 0.2s",
    }}
      onClick={() => setOpen(o => !o)}
      onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 30px rgba(0,0,0,0.4)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; }}
    >
      {/* Top row */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:20 }}>{meta.icon}</span>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontFamily:"'DM Mono',monospace", fontSize:15, fontWeight:600, color:"#fff" }}>{signal.ticker}</span>
              <span style={{ fontSize:10, padding:"2px 8px", borderRadius:20, fontWeight:600,
                background:`${meta.color}18`, border:`1px solid ${meta.color}40`, color:meta.color }}>
                {meta.label}
              </span>
            </div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.45)", marginTop:2 }}>{signal.label}</div>
          </div>
        </div>
        <div style={{ textAlign:"right", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, justifyContent:"flex-end", marginBottom:4 }}>
            <span style={{ fontSize:10, color:"rgba(255,255,255,0.3)" }}>STRENGTH</span>
            <span style={{ fontFamily:"'DM Mono',monospace", fontSize:14, fontWeight:700, color:meta.color }}>{signal.strength}</span>
          </div>
          {signal.price && (
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.5)", fontFamily:"'DM Mono',monospace" }}>
              ${signal.price.toFixed(2)}
              <span style={{ marginLeft:6, color:isPos?"#00ffa3":"#ff6b6b" }}>
                {isPos?"▲":"▼"}{Math.abs(signal.change ?? 0).toFixed(2)}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Strength bar */}
      <div style={{ marginTop:12, height:3, background:"rgba(255,255,255,0.06)", borderRadius:2, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${signal.strength}%`, background:meta.color, borderRadius:2,
          transition:"width 1s cubic-bezier(.4,0,.2,1)" }}/>
      </div>

      {/* Expanded detail */}
      {open && (
        <div style={{ marginTop:14, paddingTop:14, borderTop:"1px solid rgba(255,255,255,0.06)" }}>
          <p style={{ fontSize:12, color:"rgba(255,255,255,0.5)", lineHeight:1.7, margin:0 }}>{signal.detail}</p>
          {signal.headlines?.length > 0 && (
            <ul style={{ marginTop:10, paddingLeft:0, listStyle:"none", display:"flex", flexDirection:"column", gap:6 }}>
              {signal.headlines.slice(0,3).map((h,i) => (
                <li key={i} style={{ fontSize:11, color:"rgba(255,255,255,0.35)", paddingLeft:12, borderLeft:"2px solid rgba(255,255,255,0.1)" }}>{h}</li>
              ))}
            </ul>
          )}
          {signal.insider && (
            <div style={{ marginTop:8, fontSize:11, color:"rgba(255,255,255,0.35)" }}>
              Filed by: <span style={{ color:"#a29bfe" }}>{signal.insider}</span>
              {signal.filed && <span style={{ marginLeft:8, color:"rgba(255,255,255,0.2)" }}>on {signal.filed}</span>}
            </div>
          )}
          {signal.ratio && (
            <div style={{ marginTop:8, fontSize:11, color:"rgba(255,255,255,0.35)" }}>
              Today: <span style={{ color:"#ffd166", fontFamily:"'DM Mono',monospace" }}>{(signal.todayVol/1e6).toFixed(1)}M shares</span>
              <span style={{ margin:"0 6px", color:"rgba(255,255,255,0.2)" }}>vs</span>
              avg: <span style={{ fontFamily:"'DM Mono',monospace" }}>{(signal.avgVol/1e6).toFixed(1)}M</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
