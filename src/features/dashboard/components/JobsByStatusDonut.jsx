import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/formatters";
import { ChartCard } from "@/components/data/ChartCard";

const STATUS_COLORS = {
  in_progress: "#38bdf8",
  assigned: "#818cf8",
  completed: "#10b981",
  on_the_way: "#f59e0b",
  inviting: "#eab308",
  cancelled: "#64748b",
  disputed: "#f43f5e",
  job_sheet_pending: "#a855f7",
};

export function JobsByStatusDonut({ data = [], loading = false, className }) {
  const totalJobs = data.reduce((sum, item) => sum + (item.count || 0), 0);

  const formattedData = data.map((item) => ({
    ...item,
    color: STATUS_COLORS[item.status] || item.color || "#94a3b8",
  }));

  return (
    <ChartCard
      title="Jobs by Lifecycle Status"
      subtitle="Operational distribution across all 13 states"
      loading={loading}
      className={className}
      footer={
        <div className="flex items-center justify-between w-full text-[11px] text-slate-400">
          <span>Total tracked jobs in timeframe</span>
          <span className="font-bold text-white font-mono">{totalJobs} bookings</span>
        </div>
      }
    >
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 h-full py-2">
        {/* Donut Chart Canvas */}
        <div className="h-56 w-56 relative shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const item = payload[0].payload;
                  return (
                    <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl text-xs space-y-1 z-50">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-bold text-white">{item.label || item.status}</span>
                      </div>
                      <p className="text-slate-300 font-mono">
                        Count: <span className="font-bold text-white">{item.count}</span> ({item.percentage}%)
                      </p>
                      {item.value > 0 && (
                        <p className="text-slate-400 text-[11px]">
                          Value: {formatCurrency(item.value)}
                        </p>
                      )}
                    </div>
                  );
                }}
              />
              <Pie
                data={formattedData}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={88}
                paddingAngle={3}
                stroke="#0f172a"
                strokeWidth={2}
              >
                {formattedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Center Callout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-2xl font-black text-white font-mono leading-none">
              {totalJobs}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
              Active Lifecycle
            </span>
          </div>
        </div>

        {/* Legend Breakdown Grid */}
        <div className="flex-1 w-full grid grid-cols-2 gap-2 text-xs">
          {formattedData.map((item, idx) => (
            <div
              key={idx}
              className="p-2 rounded-lg bg-slate-950/70 border border-slate-850 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[11px] text-slate-300 font-medium truncate capitalize">
                  {item.label || item.status.replace(/_/g, " ")}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="font-bold text-white font-mono text-[11px]">
                  {item.count}
                </span>
                <span className="text-[10px] text-slate-500 ml-1">
                  ({item.percentage}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}

export default JobsByStatusDonut;
