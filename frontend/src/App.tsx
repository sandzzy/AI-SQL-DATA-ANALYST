import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import LoginPage    from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import AppLayout    from "@/components/layout/AppLayout";
import ChatPage      from "@/pages/ChatPage";
import QueryPage     from "@/pages/QueryPage";
import HistoryPage   from "@/pages/HistoryPage";
import UploadPage    from "@/pages/UploadPage";
import DashboardPage from "@/pages/DashboardPage";
import AnalyticsPage from "@/pages/AnalyticsPage";

function PrivateRoute({ children }: { children: React.ReactNode }) {
  return useAuthStore(s => s.isAuthenticated) ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route index              element={<Navigate to="/chat" replace />} />
        <Route path="chat"        element={<ChatPage />} />
        <Route path="query"       element={<QueryPage />} />
        <Route path="history"     element={<HistoryPage />} />
        <Route path="upload"      element={<UploadPage />} />
        <Route path="dashboards"  element={<DashboardPage />} />
        <Route path="analytics"   element={<AnalyticsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
