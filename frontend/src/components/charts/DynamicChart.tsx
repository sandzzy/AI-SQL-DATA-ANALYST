import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter, AreaChart, Area,
         XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { ChartConfig } from "@/types";

const COLORS = ["#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#f97316","#84cc16"];

interface Props { config: ChartConfig; data: Record<string,any>[]; }

export default function DynamicChart({ config, data }: Props) {
  const { type, xKey = "", yKey = "" } = config;
  const h = 280;

  if (type === "pie") {
    return (
      <ResponsiveContainer width="100%" height={h}>
        <PieChart>
          <Pie data={data} dataKey={yKey} nameKey={xKey} cx="50%" cy="50%" outerRadius={100} label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    );
  }
  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={h}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey={xKey} tick={{fontSize:11,fill:"#94a3b8"}} />
          <YAxis tick={{fontSize:11,fill:"#94a3b8"}} />
          <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
          <Line type="monotone" dataKey={yKey} stroke="#3b82f6" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  if (type === "area") {
    return (
      <ResponsiveContainer width="100%" height={h}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey={xKey} tick={{fontSize:11,fill:"#94a3b8"}} />
          <YAxis tick={{fontSize:11,fill:"#94a3b8"}} />
          <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
          <Area type="monotone" dataKey={yKey} stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    );
  }
  if (type === "scatter") {
    return (
      <ResponsiveContainer width="100%" height={h}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey={xKey} tick={{fontSize:11,fill:"#94a3b8"}} />
          <YAxis dataKey={yKey} tick={{fontSize:11,fill:"#94a3b8"}} />
          <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
          <Scatter data={data} fill="#3b82f6" />
        </ScatterChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={h}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey={xKey} tick={{fontSize:11,fill:"#94a3b8"}} />
        <YAxis tick={{fontSize:11,fill:"#94a3b8"}} />
        <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
        <Bar dataKey={yKey} fill="#3b82f6" radius={[4,4,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
