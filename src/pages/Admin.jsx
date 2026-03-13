import { useState, useEffect } from "react";
import { ALL_CATEGORIES } from "../constants.js";

export default function Admin() {
  const [stocks, setStocks]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [toast, setToast]       = useState(null);
  const [newStock, setNewStock] = useState({ ticker:"", name:"", category:"AI Infrastructure", hype:80 });

  const showToast = (msg, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    fetch("/api/admin")
      .then(r => r.json())
      .then(d => { setStocks(d); setLoading(false); })
      .catch(() => { showToast("Could not load stocks", false); setLoading(false); });
  }, []);

  const save = async (list) => {
    setSaving(true);
    try {
      const r = await fetch("/api/admin", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(list) });
      const d = await r.json();
      if (d.success) { setStocks(list); showToast(`Saved — ${d.count} stocks`); }
      else showToast("Save failed", false);
    } catch { showToast("Save failed", false); }
    setSaving(false);
  };

  const remove   = ticker => save(stocks.filter(s => s.ticker !== ticker));
  const updateHype = (ticker, val) => setStocks(prev => prev.map(s => s.ticker === ticker ? { ...s, hype: Number(val) } : s));

  const add = () => {
    const t = newStock.ticker.trim().toUpperCase();
    if (!t || !newStock.name.trim()) { showToast("Ticker and name required", false); return; }
    if (stocks.find(s => s.ticker === t)) { showToast("Ticker already exists", false); return; }
    save([...stocks, { ...newStock, ticker:t, name:newStock.name.trim(), hype:Number(newStock.hype) }]);
    setNewStock({ ticker:"", name:"", category:"AI Infrastructure", hype:80 });
  };

  const inp = (extra = {}) => ({
    background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
    color:"#fff", padding:"9px 12px", borderRadius:8, fontSize:13,
    fontFamily:"'DM Sans',sans-serif", outline:"none", ...extra,
  });

  return (
    <div style={{ padding:"40px", maxWidth:1200, margin:"0 auto" }}>
      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed", top:24, right:24, padding:"12px 20px", borderRadius:10, zIndex:999,
          background:toast.ok ? "rgba(0,255,163,0.15)" : "rgba(255,107,107,0.15)",
          border:`1px solid ${toast.ok ? "rgba(0,255,163,0.3)" : "rgba(255,107,107,0.3)"}`,
          color:toast.ok ? "#00ffa3" : "#ff6b6b", fontSize:13, fontFamily:"'DM Mono',monospace" }}>
          {toast.msg}
        </div>
      )}

      <div style={{ marginBottom:32 }}>
        <p style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>Manage your stock list — changes go live on next page load</p>
      </div>

      {/* Add Stock */}
      <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, padding:"24px", marginBottom:32 }}>
        <h2 style={{ fontSize:14, fontWeight:600, color:"rgba(255,255,255,0.7)", marginBottom:16, letterSpacing:0.5, textTransform:"uppercase" }}>Add Stock</h2>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"flex-end" }}>
          {[
            { label:"TICKER", key:"ticker", width:100, maxLen:6, transform: v => v.toUpperCase() },
            { label:"COMPANY NAME", key:"name", width:200, placeholder:"e.g. NVIDIA Corp" },
          ].map(f => (
            <div key={f.key} style={{ display:"flex", flexDirection:"column", gap:6 }}>
              <label style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>{f.label}</label>
              <input value={newStock[f.key]}
                onChange={e => setNewStock(p => ({ ...p, [f.key]: f.transform ? f.transform(e.target.value) : e.target.value }))}
                placeholder={f.placeholder || `e.g. ${f.key}`}
                maxLength={f.maxLen}
                style={{ ...inp(), width:f.width }}/>
            </div>
          ))}
          <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
            <label style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>CATEGORY</label>
            <select value={newStock.category} onChange={e => setNewStock(p => ({ ...p, category:e.target.value }))}
              style={{ ...inp(), appearance:"none", paddingRight:28, width:180 }}>
              {ALL_CATEGORIES.map(c => <option key={c} value={c} style={{ background:"#111" }}>{c}</option>)}
            </select>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
            <label style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>HYPE (1-100)</label>
            <input type="number" min={1} max={100} value={newStock.hype}
              onChange={e => setNewStock(p => ({ ...p, hype:e.target.value }))}
              style={{ ...inp(), width:80 }}/>
          </div>
          <button onClick={add} disabled={saving} style={{
            background:"rgba(0,255,163,0.1)", border:"1px solid rgba(0,255,163,0.3)",
            color:"#00ffa3", padding:"9px 20px", borderRadius:8, fontSize:13,
            cursor:saving ? "not-allowed" : "pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:500,
          }}>+ Add Stock</button>
        </div>
      </div>

      {/* Stock table */}
      <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, overflow:"hidden" }}>
        <div style={{ padding:"16px 24px", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 style={{ fontSize:14, fontWeight:600, color:"rgba(255,255,255,0.7)", letterSpacing:0.5, textTransform:"uppercase" }}>
            Stock List <span style={{ color:"rgba(255,255,255,0.3)", fontWeight:400 }}>({stocks.length})</span>
          </h2>
          <button onClick={() => save(stocks)} disabled={saving} style={{
            background:"rgba(0,180,216,0.1)", border:"1px solid rgba(0,180,216,0.3)",
            color:"#00b4d8", padding:"7px 16px", borderRadius:8, fontSize:12,
            cursor:saving ? "not-allowed" : "pointer", fontFamily:"'DM Sans',sans-serif",
          }}>{saving ? "Saving…" : "💾 Save Changes"}</button>
        </div>
        {loading
          ? <div style={{ padding:"40px", textAlign:"center", color:"rgba(255,255,255,0.2)" }}>Loading…</div>
          : <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                  {["Ticker","Name","Category","Hype Score",""].map(h => (
                    <th key={h} style={{ padding:"10px 24px", textAlign:"left", fontSize:11,
                      color:"rgba(255,255,255,0.3)", fontWeight:500, letterSpacing:0.5, textTransform:"uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stocks.map(s => (
                  <tr key={s.ticker} style={{ borderBottom:"1px solid rgba(255,255,255,0.04)", transition:"background 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,0.02)"}
                    onMouseLeave={e => e.currentTarget.style.background=""}>
                    <td style={{ padding:"12px 24px", fontFamily:"'DM Mono',monospace", fontSize:14, fontWeight:600, color:"#fff" }}>{s.ticker}</td>
                    <td style={{ padding:"12px 24px", fontSize:13, color:"rgba(255,255,255,0.6)" }}>{s.name}</td>
                    <td style={{ padding:"12px 24px" }}>
                      <span style={{ fontSize:11, padding:"3px 10px", borderRadius:20, background:"rgba(255,255,255,0.06)", color:"rgba(255,255,255,0.45)" }}>{s.category}</span>
                    </td>
                    <td style={{ padding:"12px 24px" }}>
                      <input type="range" min={1} max={100} value={s.hype}
                        onChange={e => updateHype(s.ticker, e.target.value)}
                        style={{ width:80, accentColor:"#00ffa3", cursor:"pointer" }}/>
                      <span style={{ marginLeft:8, fontSize:12, fontFamily:"'DM Mono',monospace",
                        color:s.hype > 89 ? "#00ffa3" : s.hype > 74 ? "#ffd166" : "#ff6b6b" }}>{s.hype}</span>
                    </td>
                    <td style={{ padding:"12px 24px" }}>
                      <button onClick={() => remove(s.ticker)} style={{
                        background:"rgba(255,107,107,0.08)", border:"1px solid rgba(255,107,107,0.2)",
                        color:"#ff6b6b", padding:"5px 12px", borderRadius:6, fontSize:12,
                        cursor:"pointer", fontFamily:"'DM Sans',sans-serif",
                      }}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>
    </div>
  );
}
