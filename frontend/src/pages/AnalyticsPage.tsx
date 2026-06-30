import { useQuery } from "@tanstack/react-query";
import api from "@/utils/api";
import { Stats } from "@/types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, CheckCircle, XCircle, Clock, BarChart3 } from "lucide-react";

export default function AnalyticsPage() {
  const { data: stats } = useQuery<Stats>({ queryKey:["stats"], queryFn:()=>api.get("/analytics/stats").then(r=>r.data) });
  const { data: daily = [] } = useQuery<{day:string;count:number}[]>({
    queryKey:["daily-usage"], queryFn:()=>api.get("/analytics/daily-usage?days=30").then(r=>r.data)
  });

  const kpis = stats ? [
    { label:"Total queries", value:stats.total_queries, icon:BarChart3, color:"text-blue-400" },
    { label:"Successful", value:stats.successful, icon:CheckCircle, color:"text-green-400" },
    { label:"Errors", value:stats.errors, icon:XCircle, color:"text-red-400" },
    { label:"Avg exec time", value:`${stats.avg_exec_ms.toFixed(0)}ms`, icon:Clock, color:"text-yellow-400" },
  ] : [];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-400" /> Analytics
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">Your personal usage statistics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <Icon className={`w-5 h-5 ${color} mb-3`} />
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {daily.length > 0 && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">Queries per day (last 30 days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="day" tick={{fontSize:10,fill:"#94a3b8"}} />
              <YAxis tick={{fontSize:10,fill:"#94a3b8"}} allowDecimals={false} />
              <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
              <Bar dataKey="count" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {daily.length === 0 && (
        <div className="card p-12 text-center text-slate-600">
          <BarChart3 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No usage data yet — run some queries first!</p>
        </div>
      )}
    </div>
  );
}
