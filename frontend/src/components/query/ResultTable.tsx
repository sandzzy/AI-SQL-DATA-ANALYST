import { ChartConfig } from "@/types";
import DynamicChart from "@/components/charts/DynamicChart";

interface Props {
  columns: string[];
  rows: (string|number|null)[][];
  row_count: number;
  execution_time_ms: number;
  chart_config?: ChartConfig;
}

export default function ResultTable({ columns, rows, row_count, execution_time_ms, chart_config }: Props) {
  const chartData = rows.map(row => {
    const obj: Record<string,any> = {};
    columns.forEach((col, i) => { obj[col] = row[i]; });
    return obj;
  });

  return (
    <div className="space-y-4">
      {chart_config && chart_config.type !== "table" && (
        <div className="card p-4">
          <h3 className="text-sm font-medium text-slate-300 mb-1">{chart_config.title}</h3>
          {chart_config.description && <p className="text-xs text-slate-500 mb-3">{chart_config.description}</p>}
          <DynamicChart config={chart_config} data={chartData} />
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
          <span className="text-xs text-slate-400">{row_count} rows in {execution_time_ms.toFixed(1)}ms</span>
          <span className="text-xs text-slate-600">{columns.length} columns</span>
        </div>
        <div className="overflow-x-auto max-h-96">
          <table className="w-full table-auto">
            <thead className="sticky top-0">
              <tr>
                {columns.map(col => <th key={col}>{col}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className="hover:bg-slate-800/50 transition-colors">
                  {row.map((cell, ci) => (
                    <td key={ci}>{cell === null ? <span className="text-slate-600 italic">NULL</span> : String(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <div className="py-12 text-center text-slate-500 text-sm">No results returned</div>
          )}
        </div>
      </div>
    </div>
  );
}
