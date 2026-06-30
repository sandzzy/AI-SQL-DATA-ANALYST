import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import api from "@/utils/api";
import { QueryResult } from "@/types";
import ResultTable from "@/components/query/ResultTable";
import SQLBlock from "@/components/query/SQLBlock";
import { Search, Loader2, Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import ReactMarkdown from "react-markdown";

const EXAMPLES = [
  "Show me the top 10 customers by total order value",
  "What are the monthly sales trends for this year?",
  "Which products have the highest profit margin?",
  "List customers who haven't ordered in the last 90 days",
  "Compare revenue by category for Q1 vs Q2",
];

export default function QueryPage() {
  const [question, setQuestion] = useState("");
  const [showInsights, setShowInsights] = useState(true);
  const [result, setResult] = useState<QueryResult | null>(null);

  const mutation = useMutation({
    mutationFn: (q: string) => api.post<QueryResult>("/query/run", { question: q, include_chart: true, include_insights: true }).then(r => r.data),
    onSuccess: (data) => { setResult(data); },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) mutation.mutate(question.trim());
  };

  return (
    <div className="h-full flex flex-col p-6 gap-5 max-w-5xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-white">SQL Query</h1>
        <p className="text-sm text-slate-400 mt-0.5">Ask a question in plain English — get SQL + results instantly</p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={question} onChange={e => setQuestion(e.target.value)}
            className="input pl-9 py-3 text-sm" placeholder="Ask anything about your data..." />
        </div>
        <button type="submit" disabled={mutation.isPending || !question.trim()} className="btn-primary px-5">
          {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Run"}
        </button>
      </form>

      {!result && !mutation.isPending && (
        <div className="card p-5">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5" /> Example questions
          </p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map(ex => (
              <button key={ex} onClick={() => setQuestion(ex)}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700 hover:border-blue-600/50">
                {ex}
              </button>
            ))}
          </div>
        </div>
      )}

      {mutation.isPending && (
        <div className="card p-8 flex items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
          <span className="text-sm">Generating SQL and running query...</span>
        </div>
      )}

      {mutation.isError && (
        <div className="card p-4 border-red-800 bg-red-900/10">
          <p className="text-sm text-red-400">{(mutation.error as any)?.response?.data?.detail || "Query failed"}</p>
        </div>
      )}

      {result && !mutation.isPending && (
        <div className="space-y-4 animate-fade-in">
          <SQLBlock sql={result.sql} />

          {result.insights && (
            <div className="card border-blue-800/50 bg-blue-900/10">
              <button onClick={() => setShowInsights(p => !p)}
                className="w-full flex items-center justify-between p-4 text-sm font-medium text-blue-300">
                <span className="flex items-center gap-2"><Lightbulb className="w-4 h-4" /> AI Insights</span>
                {showInsights ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showInsights && (
                <div className="px-4 pb-4 text-sm text-slate-300 prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{result.insights}</ReactMarkdown>
                </div>
              )}
            </div>
          )}

          <ResultTable columns={result.columns} rows={result.rows}
            row_count={result.row_count} execution_time_ms={result.execution_time_ms}
            chart_config={result.chart_config} />
        </div>
      )}
    </div>
  );
}
