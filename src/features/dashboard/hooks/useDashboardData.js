import { useState, useEffect, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export function useDashboardData(initialPreset = "30d") {
  const queryClient = useQueryClient();
  const [dateRange, setDateRange] = useState(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
      preset: initialPreset,
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
    };
  });

  const [liveEvents, setLiveEvents] = useState([]);

  // Fetch KPI snapshot from v_admin_kpis
  const kpisQuery = useQuery({
    queryKey: ["dashboard-kpis", dateRange],
    queryFn: () => marketplaceApi.getAdminKpis(dateRange),
    refetchInterval: 30000,
  });

  // Fetch Jobs distribution from v_jobs_by_status
  const jobsByStatusQuery = useQuery({
    queryKey: ["dashboard-jobs-status", dateRange],
    queryFn: () => marketplaceApi.getJobsByStatus(dateRange),
    refetchInterval: 30000,
  });

  // Fetch 30-day cash vs online revenue from v_revenue_daily
  const dailyRevenueQuery = useQuery({
    queryKey: ["dashboard-daily-revenue", dateRange],
    queryFn: () => marketplaceApi.getDailyRevenue(30),
    refetchInterval: 30000,
  });

  // Fetch top technician performance from v_worker_leaderboard
  const leaderboardQuery = useQuery({
    queryKey: ["dashboard-leaderboard", dateRange],
    queryFn: () => marketplaceApi.getWorkerLeaderboard(6),
    refetchInterval: 30000,
  });

  // Fetch new user signups line trend
  const signupsTrendQuery = useQuery({
    queryKey: ["dashboard-signups-trend", dateRange],
    queryFn: () => marketplaceApi.getSignupsTrend(14),
    refetchInterval: 60000,
  });

  // Initial recent activity feed
  const recentActivityQuery = useQuery({
    queryKey: ["dashboard-recent-activity"],
    queryFn: () => marketplaceApi.getRecentActivity(10),
  });

  // Initialize live feed from initial query
  useEffect(() => {
    if (recentActivityQuery.data && liveEvents.length === 0) {
      setLiveEvents(recentActivityQuery.data);
    }
  }, [recentActivityQuery.data, liveEvents.length]);

  // Realtime subscription via Supabase with simulated periodic ticker fallback
  useEffect(() => {
    let intervalId;

    if (isSupabaseConfigured) {
      const channel = supabase
        .channel("dashboard-realtime-activity")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "jobs" },
          (payload) => {
            const newEvent = {
              id: `job-${payload.new.id}-${Date.now()}`,
              type: "job",
              title: payload.new.title || "New Service Order",
              code: payload.new.code || `JB-${payload.new.id.slice(0, 6)}`,
              category: payload.new.category || "General",
              amount: payload.new.estimated_total || 1500,
              status: payload.new.status || "inviting",
              actor: "Customer Order Dispatch",
              timestamp: new Date().toISOString(),
            };
            setLiveEvents((prev) => [newEvent, ...prev.slice(0, 19)]);
            queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard-jobs-status"] });
          }
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "payments" },
          (payload) => {
            const newEvent = {
              id: `pay-${payload.new.id}-${Date.now()}`,
              type: "payment",
              title: payload.new.method === "cash" ? "Cash Fee Collected" : "Online Payment Cleared",
              code: payload.new.payment_reference || `PAY-${payload.new.id.slice(0, 6)}`,
              amount: payload.new.amount || 1800,
              method: payload.new.method || "online",
              platform_fee: payload.new.platform_fee || 270,
              status: payload.new.status || "completed",
              actor: payload.new.method === "cash" ? "Worker Cash Debit" : "Razorpay Escrow Inflow",
              timestamp: new Date().toISOString(),
            };
            setLiveEvents((prev) => [newEvent, ...prev.slice(0, 19)]);
            queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard-daily-revenue"] });
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      // Local development simulated pulse (adds an activity item every ~45 seconds)
      const simulatedStream = [
        {
          type: "job",
          title: "Split AC Compressor Installation",
          code: "JB-2025-0895",
          category: "HVAC / AC",
          amount: 3200,
          status: "in_progress",
          actor: "Vikram Rathod (Technician)",
        },
        {
          type: "payment",
          title: "Online Payout Cleared",
          code: "PAY-99220",
          amount: 2450,
          method: "online",
          platform_fee: 367,
          status: "completed",
          actor: "Priya Sen (Employer)",
        },
        {
          type: "job",
          title: "Kitchen Sink Trap Leak Repair",
          code: "JB-2025-0896",
          category: "Plumbing",
          amount: 1100,
          status: "assigned",
          actor: "Santosh G. (Worker)",
        },
      ];

      let streamIndex = 0;
      intervalId = setInterval(() => {
        const item = simulatedStream[streamIndex % simulatedStream.length];
        streamIndex++;
        const newEvent = {
          id: `sim-${Date.now()}`,
          ...item,
          timestamp: new Date().toISOString(),
        };
        setLiveEvents((prev) => [newEvent, ...prev.slice(0, 15)]);
      }, 45000);

      return () => clearInterval(intervalId);
    }
  }, [queryClient]);

  const handleDateRangeChange = useCallback((newRange) => {
    setDateRange((prev) => ({ ...prev, ...newRange }));
  }, []);

  const refreshAll = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-jobs-status"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-daily-revenue"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-leaderboard"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-signups-trend"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-recent-activity"] });
  }, [queryClient]);

  const isLoading =
    kpisQuery.isLoading ||
    jobsByStatusQuery.isLoading ||
    dailyRevenueQuery.isLoading ||
    leaderboardQuery.isLoading;

  return {
    dateRange,
    setDateRange: handleDateRangeChange,
    refreshAll,
    kpis: kpisQuery.data,
    jobsByStatus: jobsByStatusQuery.data || [],
    dailyRevenue: dailyRevenueQuery.data || [],
    leaderboard: leaderboardQuery.data || [],
    signupsTrend: signupsTrendQuery.data || [],
    liveEvents,
    isLoading,
    isRefetching: kpisQuery.isRefetching,
  };
}

export default useDashboardData;
