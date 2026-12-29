import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { ChartCard } from "@/components/data/ChartCard";
import { Layers } from "lucide-react";

const DEFAULT_CATEGORIES = [
  { name: "Electrical", count: 48, percentage: 31, color: "#f59e0b" },
  { name: "Plumbing", count: 39, percentage: 25, color: "#38bdf8" },
  { name: "Carpentry", count: 29, percentage: 19, color: "#a855f7" },
  { name: "HVAC / AC", count: 24, percentage: 15, color: "#10b981" },
  { name: "Masonry", count: 16, percentage: 10, color: "#fb7185" },
];

export function TradeDistributionChart({
  data = DEFAULT_CATEGORIES,
  loading = false,
  className,
}) {
  const chartData = data && data.length > 0 ? data : DEFAULT_CATEGORIES;
  const totalBookings = chartData.reduce((sum, item) => sum + (item.count || 0), 0);

  return (
    <ChartCard
      title="Top Trade Categories by Demand"
      subtitle="Job volume distribution across primary skilled service domains"
      loading={loading}
      className={className}
      footer={
        <div className="flex items-center justify-between w-full text-xs text-slate-400">
          <span>Leading trades: Electrical & Plumbing</span>
          <span className="font-bold text-white font-mono">{totalBookings} total jobs</span>
        </div>
      }
    >
      <div className="h-64 w-full py-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
          >
            <XAxis type="number" stroke="#64748b" fontSize={10} tickLine={false} />
            <YAxis
              type="category"
              dataKey="name"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              width={90}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const d = payload[0]?.payload;
                return (
                  <div className="p-2.5 bg-slate-900 border border-slate-700 rounded-xl shadow-xl text-xs space-y-1 z-50">
                    <div className="flex items-center gap-1.5 font-bold text-white">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: d.color }}
                      />
                      <span>{d.name}</span>
                    </div>
                    <p className="text-slate-300 font-mono">
                      Demand: <strong className="text-white">{d.count}</strong> jobs ({d.percentage || Math.round((d.count / totalBookings) * 100)}%)
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color || "#f59e0b"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default TradeDistributionChart;
