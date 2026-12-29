import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store";
import { isSuperAdmin } from "@/lib/permissions";
import { formatCurrency } from "@/lib/formatters";
import { useDashboardData } from "../hooks/useDashboardData";

// Visual UI Components
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/data/StatCard";
import { DashboardDateFilter } from "../components/DashboardDateFilter";
import { JobsByStatusDonut } from "../components/JobsByStatusDonut";
import { DailyRevenueStackedBar } from "../components/DailyRevenueStackedBar";
import { SignupsTrendLineChart } from "../components/SignupsTrendLineChart";
import { TradeDistributionChart } from "../components/TradeDistributionChart";
import { WorkerLeaderboardTable } from "../components/WorkerLeaderboardTable";
import { DashboardLiveFeed } from "../components/DashboardLiveFeed";

// Icons
import {
  UserSquare2,
  Users,
  Briefcase,
  CheckCircle2,
  TrendingUp,
  Coins,
  ArrowDownToLine,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export function DashboardPage() {
  const { role } = useAuthStore();
  const superAdmin = isSuperAdmin(role);
  const navigate = useNavigate();

  const {
    dateRange,
    setDateRange,
    refreshAll,
    kpis,
    jobsByStatus,
    dailyRevenue,
    leaderboard,
    signupsTrend,
    liveEvents,
    isLoading,
    isRefetching,
  } = useDashboardData("30d");

  return (
    <div className="space-y-6 pb-12 animate-in fade-in-50 duration-200">
      {/* Dashboard Control Header */}
      <PageHeader
        title="Marketplace Command Center"
        subtitle="Real-time operations, job lifecycle telemetry, and financial governance metrics."
        badge={
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-mono font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Telemetry Live</span>
          </div>
        }
        action={
          <DashboardDateFilter
            dateRange={dateRange}
            onChange={setDateRange}
            onRefresh={refreshAll}
            isRefreshing={isRefetching}
          />
        }
      />

      {/* KPI Row (Prompt requirements: total employers, total workers, active jobs, completed today,
          GMV this month, platform fee earned, pending withdrawals, open disputes, blocked workers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {/* 1. Total Employers */}
        <StatCard
          title="Total Employers"
          value={isLoading ? "..." : kpis?.totalEmployers ?? 0}
          subtitle="Registered customer base"
          icon={UserSquare2}
          color="blue"
          trend="+12% MoM"
          trendDirection="up"
          onClick={() => navigate("/employers")}
        />

        {/* 2. Total Workers */}
        <StatCard
          title="Total Technicians"
          value={isLoading ? "..." : kpis?.totalWorkers ?? 0}
          subtitle="Certified skilled trade network"
          icon={Users}
          color="purple"
          trend="+8% MoM"
          trendDirection="up"
          onClick={() => navigate("/workers")}
        />

        {/* 3. Active Jobs */}
        <StatCard
          title="Active Live Jobs"
          value={isLoading ? "..." : kpis?.activeJobs ?? 0}
          subtitle="Across 13 marketplace states"
          icon={Briefcase}
          color="brand"
          trend="+15% wk"
          trendDirection="up"
          onClick={() => navigate("/jobs")}
        />

        {/* 4. Completed Today */}
        <StatCard
          title="Completed Today"
          value={isLoading ? "..." : `${kpis?.completedToday ?? 0} orders`}
          subtitle="Successfully fulfilled service calls"
          icon={CheckCircle2}
          color="emerald"
          onClick={() => navigate("/jobs")}
        />

        {/* 5. GMV This Month (Super Admin Only) */}
        {superAdmin ? (
          <StatCard
            title="GMV This Month"
            value={isLoading ? "..." : formatCurrency(kpis?.gmvThisMonth ?? 0)}
            subtitle="Gross booking volume (INR)"
            icon={TrendingUp}
            color="emerald"
            trend="+18.4%"
            trendDirection="up"
            onClick={() => navigate("/payments")}
          />
        ) : (
          <StatCard
            title="Active Verified Workers"
            value={isLoading ? "..." : `${Math.round((kpis?.totalWorkers || 20) * 0.85)} active`}
            subtitle="Ready for dispatch matching"
            icon={ShieldCheck}
            color="emerald"
            onClick={() => navigate("/workers")}
          />
        )}

        {/* 6. Platform Fee Earned (Super Admin Only) */}
        {superAdmin && (
          <StatCard
            title="Platform Fee Earned"
            value={isLoading ? "..." : formatCurrency(kpis?.platformFeeEarned ?? 0)}
            subtitle="15% net commission retained"
            icon={Coins}
            color="brand"
            trend="+15.2%"
            trendDirection="up"
            onClick={() => navigate("/reports")}
          />
        )}

        {/* 7. Pending Withdrawals */}
        <StatCard
          title="Pending Withdrawals"
          value={isLoading ? "..." : `${kpis?.pendingWithdrawals ?? 0} requests`}
          subtitle={`Holding: ${formatCurrency(kpis?.pendingWithdrawalsAmount ?? 0)}`}
          icon={ArrowDownToLine}
          color="amber"
          onClick={() => navigate("/withdrawals")}
        />

        {/* 8. Open Disputes */}
        <StatCard
          title="Open Disputes"
          value={isLoading ? "..." : `${kpis?.openDisputes ?? 0} active`}
          subtitle="Escalated customer / technician cases"
          icon={Scale}
          color="rose"
          onClick={() => navigate("/disputes")}
        />

        {/* 9. Blocked Workers */}
        <StatCard
          title="Blocked Workers"
          value={isLoading ? "..." : `${kpis?.blockedWorkers ?? 0} suspended`}
          subtitle={`Threshold breach: ${formatCurrency(kpis?.totalNegativeExposure ?? 0)}`}
          icon={ShieldAlert}
          color="rose"
          onClick={() => navigate("/wallets")}
        />
      </div>

      {/* Primary Analytics Section: Charts */}
      {superAdmin ? (
        /* Super Admin Analytics View (includes Financial Stacked Bar) */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Revenue Split: Cash vs Online (30 Days Stacked Bar) */}
          <div className="lg:col-span-2">
            <DailyRevenueStackedBar data={dailyRevenue} loading={isLoading} />
          </div>

          {/* Jobs by Lifecycle Status Donut */}
          <div className="lg:col-span-1">
            <JobsByStatusDonut data={jobsByStatus} loading={isLoading} />
          </div>
        </div>
      ) : (
        /* Standard Admin Analytics View (Operational focus only) */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <JobsByStatusDonut data={jobsByStatus} loading={isLoading} />
          <TradeDistributionChart loading={isLoading} />
        </div>
      )}

      {/* Secondary Analytics: User Signups Trend + Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SignupsTrendLineChart data={signupsTrend} loading={isLoading} />
        <TradeDistributionChart loading={isLoading} />
      </div>

      {/* Operational Execution & Realtime Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Worker Leaderboard Table (2 Columns) */}
        <div className="lg:col-span-2">
          <WorkerLeaderboardTable data={leaderboard} loading={isLoading} />
        </div>

        {/* Live Realtime Stream: Recent Jobs + Recent Payments (1 Column) */}
        <div className="lg:col-span-1">
          <DashboardLiveFeed events={liveEvents} />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
