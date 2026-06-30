import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/utils/api";
import { QueryHistory } from "@/types";
import SQLBlock from "@/components/query/SQLBlock";
import { History, ChevronDown, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/utils/cn";

export default function HistoryPage() {
  const [expanded, setExpanded] = useState<number | null>(null);
  const { data: history = [], isLoading } = useQuery<QueryHistory[]>({
    queryKey: ["history"],
    queryFn: () => api.get("/query/history?limit=50").then(r => r.data),
  });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <History className="w-5 h-5 text-blue-400" />
        <h1 className="text-xl font-bold text-white">Query History</h1>
        <span className="badge-default ml-2">{history.length}</span>
      </div>

      {isLoading && <p className="text-slate-500 text-sm">Loading history...</p>}
      {!isLoading && history.length === 0 && (
        <div className="card p-12 text-center text-slate-500">
          <History className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No queries yet. Start by running a question!</p>
        </div>
      )}

      <div className="space-y-2">
        {history.map(item => (
          <div key={item.id} className="card overflow-hidden">
            <button onClick={() => setExpanded(expanded === item.id ? null : item.id)}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-slate-800/50 transition-colors">
              {expanded === item.id ? <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" /> : <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 truncate">{item.question}</p>
                <p className="text-xs text-slate-500 mt-0.5">{formatDistanceToNow(new Date(item.created_at), {addSuffix:true})}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {item.execution_time_ms && <span className="text-xs text-slate-500">{item.execution_time_ms.toFixed(0)}ms</span>}
                {item.row_count != null && <span className="text-xs text-slate-500">{item.row_count} rows</span>}
                <span className={cn("badge", item.status === "success" ? "badge-success" : "badge-error")}>
                  {item.status}
                </span>
              </div>
            </button>
            {expanded === item.id && (
              <div className="px-4 pb-4 animate-fade-in">
                <SQLBlock sql={item.generated_sql} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
