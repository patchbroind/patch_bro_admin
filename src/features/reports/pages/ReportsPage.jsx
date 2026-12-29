import React, { useState, useMemo } from "react";
import { useReports } from "../hooks/useReports";
import ReportMetricsSummary from "../components/ReportMetricsSummary";
import ReportPrintView from "../components/ReportPrintView";
import { reportsService } from "@/services/reportsService";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  BarChart3,
  Calendar,
  Download,
  Printer,
  TrendingUp,
  Coins,
  Briefcase,
  AlertTriangle,
  Users,
  Layers,
  MapPin,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";

export function ReportsPage() {
  // Builder parameters
  const [dateRange, setDateRange] = useState("last30");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [groupBy, setGroupBy] = useState("daily");
  const [domainTab, setDomainTab] = useState("revenue"); // revenue | jobs | cancellations | workers | category | city

  // Fetch report data
  const { data: reportData, isLoading } = useReports({
    dateRange,
    startDate: dateRange === "custom" ? startDate : null,
    endDate: dateRange === "custom" ? endDate : null,
    groupBy,
  });

  const summary = reportData?.summary;
  const trendData = reportData?.trendData || [];
  const categoryPerformance = reportData?.categoryPerformance || [];
  const cityPerformance = reportData?.cityPerformance || [];
  const workerPerformance = reportData?.workerPerformance || [];
  const breakdownRows = reportData?.breakdownRows || [];

  // Date label for display and export
  const dateLabel = useMemo(() => {
    switch (dateRange) {
      case "today":
        return "Today";
      case "last7":
        return "Last 7 Days";
      case "last30":
        return "Last 30 Days";
      case "thisMonth":
        return "This Month";
      case "lastMonth":
        return "Last Month";
      case "thisQuarter":
        return "This Quarter";
      case "custom":
        return `${startDate || "Start"} to ${endDate || "End"}`;
      default:
        return "All Time";
    }
  }, [dateRange, startDate, endDate]);

  // Export CSV
  const handleExportCsv = () => {
    if (!breakdownRows.length) {
      toast.error("No report data available to export.");
      return;
    }
    reportsService.exportCsv(breakdownRows, `patchbro_report_${groupBy}`);
    toast.success("Marketplace operational report CSV downloaded.");
  };

  // Trigger Print / PDF
  const handlePrint = () => {
    window.print();
  };

  // Format currency for chart tooltip
  const tooltipFormatter = (value) => {
    if (typeof value === "number") {
      return formatCurrency(value);
    }
    return value;
  };

  const domainTabs = [
    { id: "revenue", label: "Revenue & Take-Rate", icon: Coins },
    { id: "jobs", label: "Jobs & Completion", icon: Briefcase },
    { id: "cancellations", label: "Cancellations & Disputes", icon: AlertTriangle },
    { id: "workers", label: "Worker Performance", icon: Users },
    { id: "category", label: "Category Performance", icon: Layers },
    { id: "city", label: "City Performance", icon: MapPin },
  ];

  return (
    <div className="space-y-6">
      {/* Non-print UI */}
      <div className="print:hidden space-y-6">
        {/* Header & Builder Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                FINANCIAL INTELLIGENCE
              </span>
              <span className="text-xs text-slate-500 font-mono">Real-Time Ledger Engine</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
              Marketplace Reports & Analytics Builder
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Analyze settlement accounting, platform take-rate, worker earnings, trade categories, and geographical distribution.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 text-xs font-bold flex items-center gap-2 shadow-lg shadow-brand-500/20 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print / PDF Report</span>
            </button>
          </div>
        </div>

        {/* Builder Toolbar: Date Presets & Grouping */}
        <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Date Presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-brand-400" />
                <span>Period:</span>
              </span>
              {[
                { id: "today", label: "Today" },
                { id: "last7", label: "7 Days" },
                { id: "last30", label: "30 Days" },
                { id: "thisMonth", label: "This Month" },
                { id: "lastMonth", label: "Last Month" },
                { id: "thisQuarter", label: "This Quarter" },
                { id: "custom", label: "Custom" },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setDateRange(p.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                    dateRange === p.id
                      ? "bg-brand-500 text-slate-950 font-bold"
                      : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Grouping Selector */}
            <div className="flex items-center gap-2 text-xs text-slate-400 shrink-0">
              <span className="font-semibold text-slate-300">Grouping:</span>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-brand-500"
              >
                <option value="daily">Daily Timeline</option>
                <option value="weekly">Weekly Intervals</option>
                <option value="monthly">Monthly Aggregate</option>
                <option value="by_category">By Trade Category</option>
                <option value="by_city">By Geographic City</option>
              </select>
            </div>
          </div>

          {/* Custom Date Pickers if selected */}
          {dateRange === "custom" && (
            <div className="flex items-center gap-3 pt-2 border-t border-slate-800 text-xs">
              <span className="text-slate-400">Custom Date Span:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-white rounded-lg px-2.5 py-1 focus:outline-none focus:border-brand-500"
              />
              <span className="text-slate-500">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-white rounded-lg px-2.5 py-1 focus:outline-none focus:border-brand-500"
              />
            </div>
          )}
        </div>

        {/* Executive KPI Summary Cards */}
        <ReportMetricsSummary stats={summary} />

        {/* Domain Focus Metric Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
          {domainTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = domainTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setDomainTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all shrink-0 ${
                  isActive
                    ? "bg-brand-500/20 text-brand-300 border border-brand-500/40"
                    : "text-slate-400 hover:text-white hover:bg-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Chart Visualizations based on domain tab */}
        <div className="glass-card p-6 border-slate-800">
          {/* Revenue Chart */}
          {domainTab === "revenue" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    Gross Merchandise Value (GMV) vs Platform Take-rate Revenue
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    15% commission captured across all settled quotes in {dateLabel}.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand-400" />
                    Gross GMV (₹)
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    Platform Fee (15%)
                  </span>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorGmv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorFee" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }}
                      formatter={tooltipFormatter}
                    />
                    <Area type="monotone" dataKey="gmv" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorGmv)" name="Gross GMV" />
                    <Area type="monotone" dataKey="platformFee" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorFee)" name="Platform Fee" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Jobs & Completion Chart */}
          {domainTab === "jobs" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    Completed Jobs vs Cancellations Funnel
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Operational fulfillment rate across marketplace orders.
                  </p>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                    <Legend />
                    <Bar dataKey="completedJobs" fill="#3b82f6" name="Completed Jobs" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="cancelledJobs" fill="#f43f5e" name="Cancelled Orders" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Cancellations & Penalties Tab */}
          {domainTab === "cancellations" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Cancellation Analytics & Penalty Surcharges
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Financial discipline enforcement: {formatCurrency(summary?.totalPenalties || 0)} total penalty revenue captured.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Total Cancellations</span>
                  <p className="text-2xl font-bold font-mono text-rose-400">{summary?.cancelledJobsCount}</p>
                  <span className="text-[10px] text-slate-500">Benchmark target &lt; 8%</span>
                </div>
                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Worker Penalty Rate</span>
                  <p className="text-2xl font-bold font-mono text-amber-300">₹150 / no-show</p>
                  <span className="text-[10px] text-slate-500">Debited automatically from wallet</span>
                </div>
                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Cancellation Rate</span>
                  <p className="text-2xl font-bold font-mono text-emerald-400">{summary?.cancellationRate}%</p>
                  <span className="text-[10px] text-slate-500">Industry avg: 12.4%</span>
                </div>
              </div>
            </div>
          )}

          {/* Worker Performance Leaderboard */}
          {domainTab === "workers" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Skilled Worker Performance & Earnings Leaderboard
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Top performing verified technicians ranked by volume and earnings.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                      <th className="py-2.5 px-3">Rank & Professional</th>
                      <th className="py-2.5 px-3">Primary Trade</th>
                      <th className="py-2.5 px-3">City Hub</th>
                      <th className="py-2.5 px-3 text-center">Rating</th>
                      <th className="py-2.5 px-3 text-center">Completed Jobs</th>
                      <th className="py-2.5 px-3 text-right">Net Worker Earnings</th>
                      <th className="py-2.5 px-3 text-center">Reliability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {workerPerformance.map((w, idx) => (
                      <tr key={w.id} className="hover:bg-slate-900/50">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-slate-800 text-[10px] font-bold text-slate-300 flex items-center justify-center font-mono">
                              #{idx + 1}
                            </span>
                            <span className="font-semibold text-white">{w.worker_name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-300">{w.skill}</td>
                        <td className="py-3 px-3 text-slate-400">{w.city}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold font-mono">
                            ★ {w.rating}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-semibold text-slate-200">
                          {w.completedJobs}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                          {formatCurrency(w.totalEarnings)}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-brand-300 font-semibold">
                          {w.completionRate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Category Performance */}
          {domainTab === "category" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Category & Trade Performance Breakdown
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Revenue and job volume comparison by service vertical.
                </p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryPerformance} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="category" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} formatter={tooltipFormatter} />
                    <Bar dataKey="gmv" fill="#f59e0b" name="Category GMV" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="platformFee" fill="#10b981" name="Platform Take (15%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* City Performance */}
          {domainTab === "city" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Geographic City Performance & Market Share
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Hub revenue and order density across active regions.
                </p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cityPerformance} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="city" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} formatter={tooltipFormatter} />
                    <Bar dataKey="gmv" fill="#3b82f6" name="City GMV" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="platformFee" fill="#8b5cf6" name="Platform Take (15%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Granular Breakdown Table */}
        <div className="glass-card p-6 border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Granular Financial & Operations Ledger ({groupBy.replace("_", " ").toUpperCase()})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Exact numbers matching active grouping for audit reconciliation.
              </p>
            </div>
            <button
              onClick={handleExportCsv}
              className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1 self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Tabular CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider bg-slate-900/40">
                  <th className="py-2.5 px-3">Grouping Dimension</th>
                  <th className="py-2.5 px-3 text-center">Posted</th>
                  <th className="py-2.5 px-3 text-center">Completed</th>
                  <th className="py-2.5 px-3 text-center">Cancelled</th>
                  <th className="py-2.5 px-3 text-right">GMV (₹)</th>
                  <th className="py-2.5 px-3 text-right">Platform Fee (15%)</th>
                  <th className="py-2.5 px-3 text-right">Worker Payout</th>
                  <th className="py-2.5 px-3 text-right">Penalties</th>
                  <th className="py-2.5 px-3 text-center">Completion %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {breakdownRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-2.5 px-3 font-sans font-semibold text-white">
                      {row.dimension}
                    </td>
                    <td className="py-2.5 px-3 text-center text-slate-300">{row.jobsPosted}</td>
                    <td className="py-2.5 px-3 text-center text-emerald-400 font-bold">{row.completed}</td>
                    <td className="py-2.5 px-3 text-center text-rose-400">{row.cancelled}</td>
                    <td className="py-2.5 px-3 text-right text-slate-200">{formatCurrency(row.gmv)}</td>
                    <td className="py-2.5 px-3 text-right text-brand-400 font-bold">{formatCurrency(row.platformFee)}</td>
                    <td className="py-2.5 px-3 text-right text-emerald-300">{formatCurrency(row.netPayout)}</td>
                    <td className="py-2.5 px-3 text-right text-amber-300">{formatCurrency(row.penalties)}</td>
                    <td className="py-2.5 px-3 text-center text-blue-300 font-sans font-semibold">{row.completionRate}</td>
                  </tr>
                ))}
              </tbody>
              {/* Summary Footer */}
              <tfoot>
                <tr className="border-t-2 border-slate-700 bg-slate-900/80 font-mono font-bold text-xs">
                  <td className="py-3 px-3 font-sans text-white uppercase">Totals / Averages</td>
                  <td className="py-3 px-3 text-center text-slate-200">
                    {breakdownRows.reduce((s, r) => s + (r.jobsPosted || 0), 0)}
                  </td>
                  <td className="py-3 px-3 text-center text-emerald-300">
                    {breakdownRows.reduce((s, r) => s + (r.completed || 0), 0)}
                  </td>
                  <td className="py-3 px-3 text-center text-rose-300">
                    {breakdownRows.reduce((s, r) => s + (r.cancelled || 0), 0)}
                  </td>
                  <td className="py-3 px-3 text-right text-white">
                    {formatCurrency(breakdownRows.reduce((s, r) => s + (r.gmv || 0), 0))}
                  </td>
                  <td className="py-3 px-3 text-right text-brand-300">
                    {formatCurrency(breakdownRows.reduce((s, r) => s + (r.platformFee || 0), 0))}
                  </td>
                  <td className="py-3 px-3 text-right text-emerald-300">
                    {formatCurrency(breakdownRows.reduce((s, r) => s + (r.netPayout || 0), 0))}
                  </td>
                  <td className="py-3 px-3 text-right text-amber-300">
                    {formatCurrency(breakdownRows.reduce((s, r) => s + (r.penalties || 0), 0))}
                  </td>
                  <td className="py-3 px-3 text-center text-blue-300 font-sans">
                    {summary?.completionRate || 92}%
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* Print View rendered exclusively for window.print() */}
      <ReportPrintView
        summary={summary}
        rows={breakdownRows}
        filters={{ dateRange, groupBy }}
        dateLabel={dateLabel}
      />
    </div>
  );
}

export default ReportsPage;
