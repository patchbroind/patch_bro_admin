import React from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/formatters";

export function GmvAreaChart({ data }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="gmvGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: "#334155" }} />
          <YAxis
            stroke="#64748b"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#334155" }}
            tickFormatter={(val) => `₹${val / 1000}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              borderColor: "#334155",
              borderRadius: "8px",
              color: "#f8fafc",
              fontSize: "11px",
            }}
            formatter={(val, name) => [
              name === "gmv" ? formatCurrency(val) : val,
              name === "gmv" ? "GMV" : "Jobs",
            ]}
          />
          <Area type="monotone" dataKey="gmv" stroke="#f59e0b" strokeWidth={2.5} fill="url(#gmvGradient)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export default GmvAreaChart;
