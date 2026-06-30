export interface User {
  id: number; name: string; email: string; role: string;
  is_active: boolean; created_at: string;
}
export interface ChatSession { id: number; title: string; created_at: string; }
export interface Message {
  id: number; role: "user"|"assistant"|"system";
  content: string; sql_query?: string; chart_config?: ChartConfig; created_at: string;
}
export interface ChartConfig {
  type: "bar"|"line"|"pie"|"scatter"|"area"|"table";
  xKey?: string; yKey?: string; title?: string; description?: string;
}
export interface QueryResult {
  question: string; sql: string; columns: string[];
  rows: (string|number|null)[][]; row_count: number; execution_time_ms: number;
  chart_config?: ChartConfig; insights?: string;
}
export interface QueryHistory {
  id: number; question: string; generated_sql: string;
  execution_time_ms?: number; row_count?: number;
  status: "success"|"error"|"blocked"; created_at: string;
}
export interface UploadedFile {
  id: number; filename: string; table_name: string;
  row_count: number; column_count: number; created_at: string;
}
export interface Dashboard {
  id: number; dashboard_name: string; dashboard_json: Record<string, unknown>;
  is_public: boolean; created_at: string; updated_at: string;
}
export interface Stats { total_queries: number; avg_exec_ms: number; successful: number; errors: number; }
