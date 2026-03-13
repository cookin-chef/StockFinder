export default function Select({ value, onChange, options }) {
  return (
    <div style={{ position:"relative" }}>
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        appearance:"none", background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
        color:"#fff", padding:"9px 36px 9px 14px", borderRadius:10, fontSize:13,
        fontFamily:"'DM Sans',sans-serif", cursor:"pointer", outline:"none", minWidth:170,
      }}>
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o} style={{ background:"#111" }}>
            {o.label ?? o}
          </option>
        ))}
      </select>
      <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
        color:"rgba(255,255,255,0.35)", pointerEvents:"none", fontSize:11 }}>▾</span>
    </div>
  );
}
