import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { ChartCard } from "@/components/data/ChartCard";
import { Users, UserSquare2 } from "lucide-react";

export function SignupsTrendLineChart({ data = [], loading = false, className }) {
  const totalEmployers = data.reduce((sum, item) => sum + (item.employers || 0), 0);
  const totalWorkers = data.reduce((sum, item) => sum + (item.workers || 0), 0);
  const grandTotal = totalEmployers + totalWorkers;

  return (
    <ChartCard
      title="User Acquisition Trend"
      subtitle="Daily new employer accounts vs skilled technician signups"
      loading={loading}
      className={className}
      headerAction={
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
            <UserSquare2 className="w-3.5 h-3.5 text-brand-400" />
            <strong className="text-white font-mono">{totalEmployers}</strong> Employers
          </span>
          <span className="text-slate-600">•</span>
          <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
            <Users className="w-3.5 h-3.5 text-sky-400" />
            <strong className="text-white font-mono">{totalWorkers}</strong> Technicians
          </span>
        </div>
      }
      footer={
        <div className="flex items-center justify-between w-full text-xs text-slate-400">
          <span>Total platform registrations in cycle</span>
          <span className="font-bold text-white font-mono">{grandTotal} new accounts</span>
        </div>
      }
    >
      <div className="h-64 w-full py-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
            />
            <YAxis
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
              allowDecimals={false}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const d = payload[0]?.payload;
                return (
                  <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl text-xs space-y-1.5 z-50">
                    <div className="border-b border-slate-800 pb-1 font-bold text-white">
                      {label}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-amber-400">
                          <span className="w-2 h-2 rounded-full bg-amber-400" />
                          Employers:
                        </span>
                        <span className="font-bold font-mono text-white">{d.employers}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-sky-400">
                          <span className="w-2 h-2 rounded-full bg-sky-400" />
                          Workers:
                        </span>
                        <span className="font-bold font-mono text-white">{d.workers}</span>
                      </div>
                      <div className="border-t border-slate-800 pt-1 flex items-center justify-between font-bold">
                        <span className="text-slate-400">Combined:</span>
                        <span className="text-emerald-400 font-mono">{d.total}</span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ paddingBottom: "10px", fontSize: "11px" }}
            />
            <Line
              type="monotone"
              dataKey="employers"
              name="Employer Signups"
              stroke="#f59e0b"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#f59e0b" }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="workers"
              name="Skilled Worker Signups"
              stroke="#38bdf8"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#38bdf8" }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default SignupsTrendLineChart;
