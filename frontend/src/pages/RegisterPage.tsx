import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "@/utils/api";
import toast from "react-hot-toast";
import { Database, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({ name:"", email:"", password:"" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/register", form);
      toast.success("Account created! Please sign in.");
      navigate("/login");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mb-4">
            <Database className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create account</h1>
          <p className="text-slate-400 text-sm mt-1">Start analysing your data with AI</p>
        </div>
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {(["name","email","password"] as const).map(field => (
            <div key={field}>
              <label className="text-xs font-medium text-slate-400 block mb-1.5 capitalize">{field}</label>
              <input type={field === "password" ? "password" : field === "email" ? "email" : "text"}
                value={form[field]} onChange={e => setForm(p => ({...p, [field]: e.target.value}))}
                className="input" placeholder={field === "password" ? "Min 8 chars, 1 uppercase, 1 digit" : ""} required />
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : "Create account"}
          </button>
          <p className="text-center text-sm text-slate-500">
            Already have an account? <Link to="/login" className="text-blue-400 hover:text-blue-300">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
