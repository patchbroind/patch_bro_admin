import React, { useState } from "react";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { useLogin } from "../hooks/useLogin";
import { INITIAL_ADMINS } from "@/services/api/mockData";

export function LoginForm({ onSuccess }) {
  const [email, setEmail] = useState("super.admin@patchbro.in");
  const [password, setPassword] = useState("password123");
  const { login, isLoading, error } = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    const user = await login(email, password);
    if (user && onSuccess) onSuccess(user);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          Admin Email Address
        </label>
        <div className="mt-1.5 relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="admin@patchbro.in"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          Password
        </label>
        <div className="mt-1.5 relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>
      </div>

      {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-2.5 px-4 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isLoading ? (
          <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <span>Sign In to Operations Console</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </>
        )}
      </button>

      {/* Demo Selector */}
      <div className="mt-5 pt-4 border-t border-slate-800/80">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center mb-2">
          Demo Staff Credentials
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {INITIAL_ADMINS.slice(0, 2).map((adm) => (
            <button
              key={adm.id}
              type="button"
              onClick={() => {
                setEmail(adm.email);
                setPassword("password123");
              }}
              className={`p-2 rounded-lg border text-left transition-all ${
                email === adm.email
                  ? "bg-brand-500/15 border-brand-500/40 text-brand-300"
                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              <p className="font-semibold text-[11px] truncate">{adm.full_name}</p>
              <span className="text-[9px] uppercase font-bold opacity-75">
                {adm.role.replace("_", " ")}
              </span>
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
export default LoginForm;
