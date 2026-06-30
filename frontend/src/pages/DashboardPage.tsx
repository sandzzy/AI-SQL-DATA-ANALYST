import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/utils/api";
import { Dashboard } from "@/types";
import { LayoutDashboard, Plus, Trash2, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const qc = useQueryClient();
  const [name, setName] = useState("");

  const { data: dashboards = [] } = useQuery<Dashboard[]>({
    queryKey: ["dashboards"],
    queryFn: () => api.get("/dashboard/").then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => api.post("/dashboard/", { dashboard_name: name, dashboard_json: { widgets: [] } }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["dashboards"] }); setName(""); toast.success("Dashboard created"); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/dashboard/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["dashboards"] }); toast.success("Dashboard deleted"); },
  });

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <LayoutDashboard className="w-5 h-5 text-blue-400" /> Dashboards
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">Save and organise your favourite queries and charts</p>
      </div>

      <form onSubmit={e => { e.preventDefault(); if (name.trim()) createMutation.mutate(); }}
        className="flex gap-2">
        <input value={name} onChange={e => setName(e.target.value)}
          className="input flex-1" placeholder="Dashboard name..." />
        <button type="submit" disabled={!name.trim() || createMutation.isPending} className="btn-primary">
          <Plus className="w-4 h-4" /> Create
        </button>
      </form>

      {dashboards.length === 0 ? (
        <div className="card p-12 text-center">
          <LayoutDashboard className="w-10 h-10 mx-auto mb-3 text-slate-700" />
          <p className="text-slate-500 text-sm">No dashboards yet. Create your first one above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboards.map(d => (
            <div key={d.id} className="card p-5 flex flex-col gap-3 hover:border-slate-700 transition-colors">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-slate-200">{d.dashboard_name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Updated {formatDistanceToNow(new Date(d.updated_at), {addSuffix:true})}
                  </p>
                </div>
                <button onClick={() => deleteMutation.mutate(d.id)}
                  className="p-1 text-slate-600 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="h-24 rounded-lg bg-slate-800 flex items-center justify-center border border-slate-700">
                <LayoutDashboard className="w-8 h-8 text-slate-700" />
              </div>
              <button className="btn-ghost text-xs w-full justify-center border border-slate-700">
                <ExternalLink className="w-3.5 h-3.5" /> Open dashboard
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
