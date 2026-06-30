import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/utils/api";
import { UploadResponse, UploadedFile } from "@/types";
import { Upload, File, CheckCircle, XCircle, Loader2, Table } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";

export default function UploadPage() {
  const qc = useQueryClient();
  const [dragging, setDragging] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);

  const { data: uploads = [] } = useQuery<UploadedFile[]>({
    queryKey: ["uploads"],
    queryFn: () => api.get("/upload/list").then(r => r.data),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData(); fd.append("file", file);
      return api.post<UploadResponse>("/upload/file", fd, { headers: { "Content-Type": "multipart/form-data" } }).then(r => r.data);
    },
    onSuccess: (data) => { setUploadResult(data); qc.invalidateQueries({ queryKey: ["uploads"] }); toast.success("File uploaded and table created!"); },
    onError: (err: any) => toast.error(err.response?.data?.detail || "Upload failed"),
  });

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadMutation.mutate(file);
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Upload Data</h1>
        <p className="text-sm text-slate-400 mt-0.5">Upload CSV or Excel files — they become queryable MySQL tables instantly</p>
      </div>

      <div onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={handleDrop}
        className={cn("card border-2 border-dashed p-12 flex flex-col items-center gap-4 transition-colors cursor-pointer",
          dragging ? "border-blue-500 bg-blue-900/10" : "border-slate-700 hover:border-slate-600")}>
        {uploadMutation.isPending ? (
          <><Loader2 className="w-10 h-10 text-blue-500 animate-spin" /><p className="text-slate-400">Processing file...</p></>
        ) : (
          <>
            <Upload className={cn("w-10 h-10", dragging ? "text-blue-400" : "text-slate-600")} />
            <div className="text-center">
              <p className="text-slate-300 font-medium">Drop a file here</p>
              <p className="text-slate-500 text-sm">CSV or Excel (.xlsx) — max 50MB</p>
            </div>
            <label className="btn-secondary cursor-pointer">
              Browse files <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleFile} />
            </label>
          </>
        )}
      </div>

      {uploadResult && (
        <div className="card p-5 border-green-800/50 bg-green-900/10 animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <span className="font-medium text-green-300">Upload successful</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-slate-500 text-xs">Table name</p><p className="font-mono text-slate-300">{uploadResult.table_name}</p></div>
            <div><p className="text-slate-500 text-xs">Rows</p><p className="text-slate-300">{uploadResult.row_count.toLocaleString()}</p></div>
            <div><p className="text-slate-500 text-xs">Columns</p><p className="text-slate-300">{uploadResult.column_count}</p></div>
            <div><p className="text-slate-500 text-xs">File</p><p className="text-slate-300 truncate">{uploadResult.filename}</p></div>
          </div>
          <div className="mt-3">
            <p className="text-xs text-slate-500 mb-1.5">Columns: {uploadResult.columns.join(" · ")}</p>
          </div>
          {uploadResult.preview.length > 0 && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-slate-700">
              <table className="w-full table-auto text-xs">
                <thead><tr>{uploadResult.columns.map(c => <th key={c} className="px-2 py-1.5 bg-slate-800 text-slate-400 text-left font-medium">{c}</th>)}</tr></thead>
                <tbody>{uploadResult.preview.slice(0,5).map((row,ri) => (
                  <tr key={ri} className="border-t border-slate-800">{uploadResult.columns.map(c => <td key={c} className="px-2 py-1.5 text-slate-300 font-mono">{String(row[c] ?? "")}</td>)}</tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2"><Table className="w-4 h-4" /> Uploaded Tables</h2>
        {uploads.length === 0 ? (
          <div className="card p-8 text-center text-slate-600 text-sm">No files uploaded yet</div>
        ) : (
          <div className="space-y-2">
            {uploads.map(u => (
              <div key={u.id} className="card p-4 flex items-center gap-4">
                <File className="w-8 h-8 text-blue-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{u.filename}</p>
                  <p className="text-xs font-mono text-slate-500">{u.table_name}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm text-slate-300">{u.row_count?.toLocaleString()} rows</p>
                  <p className="text-xs text-slate-500">{u.column_count} cols</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
