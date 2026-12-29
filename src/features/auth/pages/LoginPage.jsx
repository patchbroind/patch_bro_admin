import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Wrench } from "lucide-react";
import LoginForm from "../components/LoginForm";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-slate-950 font-black shadow-xl shadow-brand-500/20 mx-auto">
          <Wrench className="w-7 h-7 stroke-[2.5]" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-white tracking-tight">PATCH BRO</h2>
        <p className="mt-1 text-[11px] uppercase tracking-widest text-brand-400 font-semibold">
          Operations & Platform Governance
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="glass-card py-8 px-6 sm:px-8 border-slate-800">
          <LoginForm onSuccess={() => navigate(from, { replace: true })} />
        </div>
      </div>
    </div>
  );
}
export default LoginPage;
