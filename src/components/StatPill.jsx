export default function StatPill({ label, value, accent }) {
  return (
    <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)",
      borderRadius:12, padding:"14px 20px", display:"flex", flexDirection:"column", gap:4 }}>
      <span style={{ fontSize:11, color:"rgba(255,255,255,0.35)", textTransform:"uppercase", letterSpacing:0.5 }}>{label}</span>
      <span style={{ fontSize:22, fontWeight:700, color:accent ?? "#fff", fontFamily:"'DM Mono',monospace" }}>{value}</span>
    </div>
  );
}
