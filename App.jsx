import { useState, useEffect, useCallback } from "react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";

const CATEGORIES = ["All","AI Infrastructure","AI Applications","AI Fintech","AI Data","AI Health","AI Chips","AI Mobility"];
const CAP_RANGES = [
  { label:"All Caps",    min:0,  max:Infinity },
  { label:"$2B – $5B",  min:2,  max:5        },
  { label:"$5B – $10B", min:5,  max:10       },
  { label:"$10B – $15B",min:10, max:15       },
];
const ALL_CATEGORIES = ["AI Infrastructure","AI Applications","AI Fintech","AI Data","AI Health","AI Chips","AI Mobility"];

const fmtB     = n => n    ? `$${n.toFixed(1)}B`                            : "—";
const fmtRev   = n => !n   ? "—" : n>=1000 ? `$${(n/1000).toFixed(1)}B`   : `$${n}M`;
const fmtPrice = n => n    ? `$${n.toFixed(2)}`                             : "—";
const fmtVol   = n => !n   ? "—" : n>=1e6  ? `${(n/1e6).toFixed(1)}M`     : `${(n/1e3).toFixed(0)}K`;

/* ── Sparkline ── */
const SparkLine = ({ data, change }) => {
  if (!data || data.length < 2) return (
    <div style={{height:48,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <span style={{fontSize:11,color:"rgba(255,255,255,0.15)"}}>no chart</span>
    </div>
  );
  const color = (change??0)>=0?"#00ffa3":"#ff6b6b";
  return (
    <ResponsiveContainer width="100%" height={48}>
      <AreaChart data={data.map((v,i)=>({v,i}))} margin={{top:4,right:0,bottom:0,left:0}}>
        <defs>
          <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} stopOpacity={0.25}/>
            <stop offset="100%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill="url(#sg)" dot={false}/>
        <Tooltip content={()=>null}/>
      </AreaChart>
    </ResponsiveContainer>
  );
};

/* ── Hype Bar ── */
const HypeBar = ({ value }) => (
  <div style={{display:"flex",alignItems:"center",gap:8}}>
    <div style={{flex:1,height:4,background:"rgba(255,255,255,0.08)",borderRadius:2,overflow:"hidden"}}>
      <div style={{height:"100%",width:`${value}%`,borderRadius:2,transition:"width 0.8s cubic-bezier(.4,0,.2,1)",
        background:value>89?"#00ffa3":value>74?"#ffd166":"#ff6b6b"}}/>
    </div>
    <span style={{fontSize:11,color:"rgba(255,255,255,0.4)",minWidth:26}}>{value}</span>
  </div>
);

/* ── Stock Card ── */
const StockCard = ({ stock, idx }) => {
  const isPos = (stock.change??0)>=0;
  const loading = stock.price===null && stock.marketCap===null;
  return (
    <div className="stock-card" style={{
      animationDelay:`${idx*60}ms`,background:"rgba(255,255,255,0.03)",
      border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:"20px 22px",
      display:"flex",flexDirection:"column",gap:14,
      transition:"transform 0.2s,box-shadow 0.2s,border-color 0.2s",
    }}
      onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 12px 40px rgba(0,0,0,0.4)";e.currentTarget.style.borderColor="rgba(255,255,255,0.14)";}}
      onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="";e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";}}
    >
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:600,color:"#fff",letterSpacing:1}}>{stock.ticker}</span>
            <span style={{fontSize:10,fontWeight:600,letterSpacing:0.5,padding:"2px 8px",borderRadius:20,background:"rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.45)"}}>{stock.category}</span>
          </div>
          <div style={{fontSize:12,color:"rgba(255,255,255,0.35)",marginTop:2}}>{stock.name}</div>
        </div>
        <div style={{textAlign:"right"}}>
          {loading
            ? <div style={{fontSize:12,color:"rgba(255,255,255,0.2)",fontFamily:"'DM Mono',monospace"}}>Loading…</div>
            : <>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:600,color:"#fff"}}>{fmtPrice(stock.price)}</div>
                <div style={{fontSize:12,color:isPos?"#00ffa3":"#ff6b6b",fontFamily:"'DM Mono',monospace"}}>
                  {stock.change!=null?`${isPos?"▲":"▼"} ${Math.abs(stock.change).toFixed(2)}%`:"—"}
                </div>
              </>
          }
        </div>
      </div>

      <div style={{margin:"0 -4px"}}><SparkLine data={stock.spark} change={stock.change}/></div>

      {stock.description && (
        <p style={{fontSize:12,color:"rgba(255,255,255,0.4)",lineHeight:1.6,margin:0,
          display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>
          {stock.description}
        </p>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
        {[
          {label:"Mkt Cap",  val:fmtB(stock.marketCap)},
          {label:"Revenue",  val:fmtRev(stock.revenue)},
          {label:"Cash Flow",val:fmtRev(stock.cashFlow)},
        ].map(s=>(
          <div key={s.label} style={{textAlign:"center",background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"8px 4px"}}>
            <div style={{fontSize:11,color:"rgba(255,255,255,0.3)",marginBottom:2}}>{s.label}</div>
            <div style={{fontSize:12,fontWeight:600,color:"rgba(255,255,255,0.85)",fontFamily:"'DM Mono',monospace"}}>{s.val}</div>
          </div>
        ))}
      </div>

      <div>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.3)",letterSpacing:0.5,textTransform:"uppercase",marginBottom:5}}>Hype Score</div>
        <HypeBar value={stock.hype}/>
      </div>
    </div>
  );
};

/* ── Select ── */
const Select = ({ value, onChange, options }) => (
  <div style={{position:"relative"}}>
    <select value={value} onChange={e=>onChange(e.target.value)} style={{
      appearance:"none",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",
      color:"#fff",padding:"9px 36px 9px 14px",borderRadius:10,fontSize:13,
      fontFamily:"'DM Sans',sans-serif",cursor:"pointer",outline:"none",minWidth:170,
    }}>
      {options.map(o=><option key={o.value??o} value={o.value??o} style={{background:"#111"}}>{o.label??o}</option>)}
    </select>
    <span style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",color:"rgba(255,255,255,0.35)",pointerEvents:"none",fontSize:11}}>▾</span>
  </div>
);

const StatPill = ({ label, value, accent }) => (
  <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"14px 20px",display:"flex",flexDirection:"column",gap:4}}>
    <span style={{fontSize:11,color:"rgba(255,255,255,0.35)",textTransform:"uppercase",letterSpacing:0.5}}>{label}</span>
    <span style={{fontSize:22,fontWeight:700,color:accent??"#fff",fontFamily:"'DM Mono',monospace"}}>{value}</span>
  </div>
);

/* ════════════════════════════════════════
   ADMIN PANEL
════════════════════════════════════════ */
const AdminPanel = () => {
  const [stocks, setStocks]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [toast, setToast]       = useState(null);
  const [newStock, setNewStock] = useState({ ticker:"", name:"", category:"AI Infrastructure", hype:80 });

  const showToast = (msg, ok=true) => { setToast({msg,ok}); setTimeout(()=>setToast(null),3000); };

  useEffect(()=>{
    fetch("/api/admin")
      .then(r=>r.json())
      .then(d=>{ setStocks(d); setLoading(false); })
      .catch(()=>{ showToast("Could not load stocks",false); setLoading(false); });
  },[]);

  const save = async (list) => {
    setSaving(true);
    try {
      const r = await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(list)});
      const d = await r.json();
      if(d.success){ setStocks(list); showToast(`Saved — ${d.count} stocks`); }
      else showToast("Save failed",false);
    } catch { showToast("Save failed",false); }
    setSaving(false);
  };

  const remove = (ticker) => save(stocks.filter(s=>s.ticker!==ticker));

  const add = () => {
    const t = newStock.ticker.trim().toUpperCase();
    if(!t || !newStock.name.trim()){ showToast("Ticker and name required",false); return; }
    if(stocks.find(s=>s.ticker===t)){ showToast("Ticker already exists",false); return; }
    const updated = [...stocks,{...newStock,ticker:t,name:newStock.name.trim(),hype:Number(newStock.hype)}];
    save(updated);
    setNewStock({ticker:"",name:"",category:"AI Infrastructure",hype:80});
  };

  const updateHype = (ticker, val) => {
    setStocks(prev=>prev.map(s=>s.ticker===ticker?{...s,hype:Number(val)}:s));
  };

  const inp = (style={}) => ({
    background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",
    color:"#fff",padding:"9px 12px",borderRadius:8,fontSize:13,
    fontFamily:"'DM Sans',sans-serif",outline:"none",...style
  });

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0f",color:"#fff",fontFamily:"'DM Sans',sans-serif",padding:"40px"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;600&family=DM+Sans:wght@300;400;500;600&display=swap');*{box-sizing:border-box;margin:0;padding:0}`}</style>

      {/* Toast */}
      {toast && (
        <div style={{position:"fixed",top:24,right:24,padding:"12px 20px",borderRadius:10,zIndex:999,
          background:toast.ok?"rgba(0,255,163,0.15)":"rgba(255,107,107,0.15)",
          border:`1px solid ${toast.ok?"rgba(0,255,163,0.3)":"rgba(255,107,107,0.3)"}`,
          color:toast.ok?"#00ffa3":"#ff6b6b",fontSize:13,fontFamily:"'DM Mono',monospace"}}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:40}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
            <div style={{width:28,height:28,borderRadius:6,background:"linear-gradient(135deg,#00ffa3,#00b4d8)",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <span style={{fontSize:14}}>⚡</span>
            </div>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:600,color:"#fff",letterSpacing:1}}>StockFinder</span>
            <span style={{fontSize:11,padding:"2px 8px",borderRadius:20,background:"rgba(255,165,0,0.15)",border:"1px solid rgba(255,165,0,0.3)",color:"#ffa500"}}>Admin</span>
          </div>
          <p style={{fontSize:12,color:"rgba(255,255,255,0.3)"}}>Manage your stock list — changes go live on next page load</p>
        </div>
        <a href="/" style={{fontSize:12,color:"rgba(255,255,255,0.4)",textDecoration:"none",border:"1px solid rgba(255,255,255,0.1)",padding:"7px 14px",borderRadius:8}}>← Back to site</a>
      </div>

      {/* Add Stock */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:"24px",marginBottom:32}}>
        <h2 style={{fontSize:14,fontWeight:600,color:"rgba(255,255,255,0.7)",marginBottom:16,letterSpacing:0.5,textTransform:"uppercase"}}>Add Stock</h2>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"flex-end"}}>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>TICKER</label>
            <input value={newStock.ticker} onChange={e=>setNewStock(p=>({...p,ticker:e.target.value.toUpperCase()}))}
              placeholder="e.g. NVDA" style={{...inp(),width:100}} maxLength={6}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>COMPANY NAME</label>
            <input value={newStock.name} onChange={e=>setNewStock(p=>({...p,name:e.target.value}))}
              placeholder="e.g. NVIDIA Corp" style={{...inp(),width:200}}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>CATEGORY</label>
            <select value={newStock.category} onChange={e=>setNewStock(p=>({...p,category:e.target.value}))} style={{...inp(),appearance:"none",paddingRight:28}}>
              {ALL_CATEGORIES.map(c=><option key={c} value={c} style={{background:"#111"}}>{c}</option>)}
            </select>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>HYPE SCORE (1-100)</label>
            <input type="number" min={1} max={100} value={newStock.hype} onChange={e=>setNewStock(p=>({...p,hype:e.target.value}))}
              style={{...inp(),width:80}}/>
          </div>
          <button onClick={add} disabled={saving} style={{
            background:"rgba(0,255,163,0.1)",border:"1px solid rgba(0,255,163,0.3)",
            color:"#00ffa3",padding:"9px 20px",borderRadius:8,fontSize:13,
            cursor:saving?"not-allowed":"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:500,
            whiteSpace:"nowrap",
          }}>+ Add Stock</button>
        </div>
      </div>

      {/* Stock List */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,overflow:"hidden"}}>
        <div style={{padding:"16px 24px",borderBottom:"1px solid rgba(255,255,255,0.06)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h2 style={{fontSize:14,fontWeight:600,color:"rgba(255,255,255,0.7)",letterSpacing:0.5,textTransform:"uppercase"}}>
            Stock List <span style={{color:"rgba(255,255,255,0.3)",fontWeight:400}}>({stocks.length})</span>
          </h2>
          <button onClick={()=>save(stocks)} disabled={saving} style={{
            background:"rgba(0,180,216,0.1)",border:"1px solid rgba(0,180,216,0.3)",
            color:"#00b4d8",padding:"7px 16px",borderRadius:8,fontSize:12,
            cursor:saving?"not-allowed":"pointer",fontFamily:"'DM Sans',sans-serif",
          }}>{saving?"Saving…":"💾 Save Changes"}</button>
        </div>

        {loading
          ? <div style={{padding:"40px",textAlign:"center",color:"rgba(255,255,255,0.2)"}}>Loading…</div>
          : <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr style={{borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
                  {["Ticker","Name","Category","Hype Score",""].map(h=>(
                    <th key={h} style={{padding:"10px 24px",textAlign:"left",fontSize:11,color:"rgba(255,255,255,0.3)",fontWeight:500,letterSpacing:0.5,textTransform:"uppercase"}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stocks.map((s,i)=>(
                  <tr key={s.ticker} style={{borderBottom:"1px solid rgba(255,255,255,0.04)",transition:"background 0.15s"}}
                    onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.02)"}
                    onMouseLeave={e=>e.currentTarget.style.background=""}>
                    <td style={{padding:"12px 24px",fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:600,color:"#fff"}}>{s.ticker}</td>
                    <td style={{padding:"12px 24px",fontSize:13,color:"rgba(255,255,255,0.6)"}}>{s.name}</td>
                    <td style={{padding:"12px 24px"}}>
                      <span style={{fontSize:11,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.45)"}}>{s.category}</span>
                    </td>
                    <td style={{padding:"12px 24px"}}>
                      <input type="range" min={1} max={100} value={s.hype}
                        onChange={e=>updateHype(s.ticker,e.target.value)}
                        style={{width:80,accentColor:"#00ffa3",cursor:"pointer"}}/>
                      <span style={{marginLeft:8,fontSize:12,fontFamily:"'DM Mono',monospace",color:s.hype>89?"#00ffa3":s.hype>74?"#ffd166":"#ff6b6b"}}>{s.hype}</span>
                    </td>
                    <td style={{padding:"12px 24px"}}>
                      <button onClick={()=>remove(s.ticker)} style={{
                        background:"rgba(255,107,107,0.08)",border:"1px solid rgba(255,107,107,0.2)",
                        color:"#ff6b6b",padding:"5px 12px",borderRadius:6,fontSize:12,
                        cursor:"pointer",fontFamily:"'DM Sans',sans-serif",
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
};

/* ════════════════════════════════════════
   PUBLIC SCREENER
════════════════════════════════════════ */
const Screener = () => {
  const [stocks, setStocks]         = useState([]);
  const [category, setCategory]     = useState("All");
  const [capRange, setCapRange]     = useState("All Caps");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const res  = await fetch("/api/stocks");
      const data = await res.json();
      setStocks(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch {}
    setRefreshing(false);
  }, []);

  useEffect(()=>{ fetchAll(); const iv=setInterval(fetchAll,60000); return()=>clearInterval(iv); },[fetchAll]);

  const filtered = stocks.filter(s=>{
    const catOk = category==="All" || s.category===category;
    if(capRange==="All Caps") return catOk;
    const range = CAP_RANGES.find(r=>r.label===capRange);
    const mc    = s.marketCap;
    return catOk && (!mc || (mc>=range.min && mc<range.max));
  });

  const gainers   = filtered.filter(s=>s.change!=null);
  const topGainer = gainers.length ? gainers.reduce((a,s)=>(s.change??-Infinity)>(a.change??-Infinity)?s:a,gainers[0]) : null;
  const avgHype   = filtered.length ? Math.round(filtered.reduce((a,s)=>a+s.hype,0)/filtered.length) : 0;

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0f",color:"#fff",fontFamily:"'DM Sans',sans-serif"}}>
      {/* Nav */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 40px",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,borderRadius:8,background:"linear-gradient(135deg,#00ffa3,#00b4d8)",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <span style={{fontSize:16}}>⚡</span>
          </div>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:600,color:"#fff",letterSpacing:1}}>StockFinder</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          {lastUpdated&&<span style={{fontSize:11,color:"rgba(255,255,255,0.2)",fontFamily:"'DM Mono',monospace"}}>{refreshing?"⟳ Refreshing…":`Updated ${lastUpdated.toLocaleTimeString()}`}</span>}
          <button onClick={fetchAll} disabled={refreshing} style={{background:"rgba(0,255,163,0.08)",border:"1px solid rgba(0,255,163,0.2)",color:"#00ffa3",padding:"7px 16px",borderRadius:8,fontSize:12,cursor:refreshing?"not-allowed":"pointer",fontFamily:"'DM Sans',sans-serif"}}>↻ Refresh</button>
          <a href="/admin" style={{fontSize:12,color:"rgba(255,255,255,0.3)",textDecoration:"none",border:"1px solid rgba(255,255,255,0.08)",padding:"7px 14px",borderRadius:8}}>Admin</a>
        </div>
      </div>

      {/* Hero */}
      <div style={{padding:"48px 40px 32px",maxWidth:1400,margin:"0 auto"}}>
        <div style={{marginBottom:8}}><span style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",color:"#00ffa3",fontWeight:600}}>Live Screener · AI Sector</span></div>
        <h1 style={{fontSize:42,fontWeight:700,lineHeight:1.15,fontFamily:"'DM Mono',monospace",letterSpacing:-1,
          background:"linear-gradient(90deg,#fff 60%,rgba(255,255,255,0.3))",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",marginBottom:6}}>
          AI Stocks Worth<br/>Watching
        </h1>
        <p style={{color:"rgba(255,255,255,0.35)",fontSize:14,maxWidth:480,lineHeight:1.7}}>
          Curated AI equities with positive cash flow, growing revenue, and genuine market momentum. No noise.
        </p>
      </div>

      {/* Stats */}
      <div style={{padding:"0 40px 32px",maxWidth:1400,margin:"0 auto"}}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          <StatPill label="Stocks Listed" value={filtered.length} accent="#00ffa3"/>
          <StatPill label="Avg Hype Score" value={avgHype} accent="#ffd166"/>
          {topGainer&&<StatPill label="Top Gainer" value={`${topGainer.ticker} +${(topGainer.change??0).toFixed(2)}%`} accent="#00b4d8"/>}
          <StatPill label="Data Source" value="Massive.com" accent="#a29bfe"/>
        </div>
      </div>

      {/* Filters */}
      <div style={{padding:"0 40px 24px",maxWidth:1400,margin:"0 auto",display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <Select value={category} onChange={setCategory} options={CATEGORIES}/>
        <Select value={capRange} onChange={setCapRange} options={CAP_RANGES.map(r=>({value:r.label,label:r.label}))}/>
        <div style={{marginLeft:"auto",fontSize:12,color:"rgba(255,255,255,0.25)",fontFamily:"'DM Mono',monospace"}}>
          {filtered.length} result{filtered.length!==1?"s":""}
        </div>
      </div>

      {/* Category tabs */}
      <div style={{padding:"0 40px 24px",maxWidth:1400,margin:"0 auto"}}>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {CATEGORIES.map(cat=>(
            <button key={cat} onClick={()=>setCategory(cat)} style={{
              padding:"7px 16px",borderRadius:20,fontSize:12,cursor:"pointer",
              fontFamily:"'DM Sans',sans-serif",fontWeight:500,transition:"all 0.15s",
              background:category===cat?"#00ffa3":"rgba(255,255,255,0.04)",
              border:`1px solid ${category===cat?"#00ffa3":"rgba(255,255,255,0.08)"}`,
              color:category===cat?"#0a0a0f":"rgba(255,255,255,0.45)",
            }}>{cat}</button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div style={{padding:"0 40px 80px",maxWidth:1400,margin:"0 auto"}}>
        {stocks.length===0&&refreshing
          ? <div style={{textAlign:"center",color:"rgba(255,255,255,0.2)",padding:"60px 0",fontSize:14}}>Fetching live data…</div>
          : filtered.length===0
            ? <div style={{textAlign:"center",color:"rgba(255,255,255,0.2)",padding:"60px 0",fontSize:14}}>No stocks match your filters.</div>
            : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16}}>
                {filtered.map((s,i)=><StockCard key={s.ticker} stock={s} idx={i}/>)}
              </div>
        }
      </div>

      {/* Footer */}
      <div style={{borderTop:"1px solid rgba(255,255,255,0.05)",padding:"20px 40px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{fontSize:11,color:"rgba(255,255,255,0.2)",fontFamily:"'DM Mono',monospace"}}>StockFinder · Powered by Massive.com · For informational purposes only</span>
        <span style={{fontSize:11,color:"rgba(255,255,255,0.15)",fontFamily:"'DM Mono',monospace"}}>Not financial advice</span>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════
   ROOT — simple client-side routing
════════════════════════════════════════ */
export default function App() {
  const isAdmin = window.location.pathname === "/admin";
  return isAdmin ? <AdminPanel/> : <Screener/>;
}
