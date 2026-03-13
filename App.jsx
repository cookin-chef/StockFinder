import { useState }  from "react";
import Screener      from "./src/pages/Screener.jsx";
import Signals       from "./src/pages/Signals.jsx";
import Admin         from "./src/pages/Admin.jsx";

const TABS = [
  { key:"screener", label:"Screener"    },
  { key:"signals",  label:"⚡ Signals"  },
];

function Nav({ tab, setTab }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"0 40px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:24 }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"18px 0" }}>
          <div style={{ width:32, height:32, borderRadius:8, background:"linear-gradient(135deg,#00ffa3,#00b4d8)",
            display:"flex", alignItems:"center", justifyContent:"center" }}>
            <span style={{ fontSize:16 }}>⚡</span>
          </div>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:16, fontWeight:600, color:"#fff", letterSpacing:1 }}>StockFinder</span>
        </div>
        {/* Tabs */}
        <div style={{ display:"flex", gap:4 }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding:"8px 20px", fontSize:13, cursor:"pointer", background:"none",
              border:"none", outline:"none", fontFamily:"'DM Sans',sans-serif", fontWeight:500,
              color:tab === t.key ? "#fff" : "rgba(255,255,255,0.35)",
              borderBottom:tab === t.key ? "2px solid #00ffa3" : "2px solid transparent",
              transition:"all 0.15s", letterSpacing:0.3,
            }}>{t.label}</button>
          ))}
        </div>
      </div>
      <a href="/admin" style={{ fontSize:12, color:"rgba(255,255,255,0.3)", textDecoration:"none",
        border:"1px solid rgba(255,255,255,0.08)", padding:"7px 14px", borderRadius:8 }}>Admin</a>
    </div>
  );
}

function MainLayout() {
  const [tab, setTab] = useState("screener");
  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0f", color:"#fff", fontFamily:"'DM Sans',sans-serif" }}>
      <Nav tab={tab} setTab={setTab}/>
      {tab === "screener" ? <Screener/> : <Signals/>}
      <footer style={{ borderTop:"1px solid rgba(255,255,255,0.05)", padding:"20px 40px",
        display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span style={{ fontSize:11, color:"rgba(255,255,255,0.2)", fontFamily:"'DM Mono',monospace" }}>
          StockFinder · Powered by Massive.com + SEC EDGAR · For informational purposes only
        </span>
        <span style={{ fontSize:11, color:"rgba(255,255,255,0.15)", fontFamily:"'DM Mono',monospace" }}>Not financial advice</span>
      </footer>
    </div>
  );
}

function AdminLayout() {
  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0f", color:"#fff", fontFamily:"'DM Sans',sans-serif" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"20px 40px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:28, height:28, borderRadius:6, background:"linear-gradient(135deg,#00ffa3,#00b4d8)",
            display:"flex", alignItems:"center", justifyContent:"center" }}>
            <span style={{ fontSize:14 }}>⚡</span>
          </div>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:15, fontWeight:600, color:"#fff", letterSpacing:1 }}>StockFinder</span>
          <span style={{ fontSize:11, padding:"2px 8px", borderRadius:20,
            background:"rgba(255,165,0,0.15)", border:"1px solid rgba(255,165,0,0.3)", color:"#ffa500" }}>Admin</span>
        </div>
        <a href="/" style={{ fontSize:12, color:"rgba(255,255,255,0.4)", textDecoration:"none",
          border:"1px solid rgba(255,255,255,0.1)", padding:"7px 14px", borderRadius:8 }}>← Back to site</a>
      </div>
      <Admin/>
    </div>
  );
}

export default function App() {
  const isAdmin = window.location.pathname === "/admin";
  return isAdmin ? <AdminLayout/> : <MainLayout/>;
}
