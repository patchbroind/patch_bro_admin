import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { formatCurrency } from "@/lib/formatters";
import { ChartCard } from "@/components/data/ChartCard";
import { Wallet, CreditCard } from "lucide-react";

export function DailyRevenueStackedBar({ data = [], loading = false, className }) {
  const totalGmv = data.reduce((sum, item) => sum + (item.gmv || 0), 0);
  const totalCommission = data.reduce((sum, item) => sum + (item.commission || 0), 0);
  const totalOnlineCommission = data.reduce((sum, item) => sum + (item.onlineCommission || 0), 0);
  const totalCashCommission = data.reduce((sum, item) => sum + (item.cashCommission || 0), 0);

  const onlineRatio = totalCommission > 0 ? Math.round((totalOnlineCommission / totalCommission) * 100) : 0;
  const cashRatio = 100 - onlineRatio;

  return (
    <ChartCard
      title="Daily Platform Revenue Split (30 Days)"
      subtitle="Commission fee collected: Online Escrow vs Cash In-Hand Debits"
      loading={loading}
      className={className}
      headerAction={
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono font-bold">
            <CreditCard className="w-3.5 h-3.5" />
            <span>Online: {onlineRatio}%</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-bold">
            <Wallet className="w-3.5 h-3.5" />
            <span>Cash: {cashRatio}%</span>
          </span>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between w-full text-xs text-slate-400 gap-2">
          <span>
            30-Day Platform GMV:{" "}
            <strong className="text-white font-mono">{formatCurrency(totalGmv)}</strong>
          </span>
          <span>
            Net Commission Earned:{" "}
            <strong className="text-brand-400 font-mono font-bold">
              {formatCurrency(totalCommission)}
            </strong>
          </span>
        </div>
      }
    >
      <div className="h-64 w-full py-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
              tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const d = payload[0]?.payload;
                return (
                  <div className="p-3.5 bg-slate-900/95 border border-slate-700 rounded-xl shadow-2xl text-xs space-y-2 z-50 min-w-[200px]">
                    <div className="border-b border-slate-800 pb-1.5 flex items-center justify-between">
                      <span className="font-bold text-white">{d.fullDate || label}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        GMV: {formatCurrency(d.gmv)}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-amber-400">
                          <span className="w-2 h-2 rounded-full bg-amber-400" />
                          Online Commission:
                        </span>
                        <span className="font-bold font-mono text-white">
                          {formatCurrency(d.onlineCommission)} ({d.onlineCount} orders)
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-emerald-400">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          Cash Wallet Debits:
                        </span>
                        <span className="font-bold font-mono text-white">
                          {formatCurrency(d.cashCommission)} ({d.cashCount} orders)
                        </span>
                      </div>

                      <div className="border-t border-slate-800 pt-1 flex items-center justify-between font-bold">
                        <span className="text-slate-300">Total Day Revenue:</span>
                        <span className="text-brand-400 font-mono">
                          {formatCurrency(d.commission)}
                        </span>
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
            <Bar
              dataKey="onlineCommission"
              name="Online Razorpay Escrow"
              stackId="revenue"
              fill="#f59e0b"
              radius={[0, 0, 0, 0]}
            />
            <Bar
              dataKey="cashCommission"
              name="Cash Handover Platform Debit"
              stackId="revenue"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default DailyRevenueStackedBar;
