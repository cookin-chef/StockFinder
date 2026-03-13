import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";

export default function SparkLine({ data, change }) {
  if (!data || data.length < 2) return (
    <div style={{ height:48, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <span style={{ fontSize:11, color:"rgba(255,255,255,0.15)" }}>no chart</span>
    </div>
  );
  const color = (change ?? 0) >= 0 ? "#00ffa3" : "#ff6b6b";
  return (
    <ResponsiveContainer width="100%" height={48}>
      <AreaChart data={data.map((v,i) => ({v,i}))} margin={{top:4,right:0,bottom:0,left:0}}>
        <defs>
          <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} stopOpacity={0.25}/>
            <stop offset="100%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill="url(#sg)" dot={false}/>
        <Tooltip content={() => null}/>
      </AreaChart>
    </ResponsiveContainer>
  );
}
