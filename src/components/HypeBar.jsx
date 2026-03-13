export default function HypeBar({ value }) {
  const color = value > 89 ? "#00ffa3" : value > 74 ? "#ffd166" : "#ff6b6b";
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <div style={{ flex:1, height:4, background:"rgba(255,255,255,0.08)", borderRadius:2, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${value}%`, borderRadius:2, background:color,
          transition:"width 0.8s cubic-bezier(.4,0,.2,1)" }}/>
      </div>
      <span style={{ fontSize:11, color:"rgba(255,255,255,0.4)", minWidth:26 }}>{value}</span>
    </div>
  );
}
