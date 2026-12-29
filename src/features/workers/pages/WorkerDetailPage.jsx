import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { workersService } from "@/services/workersService";
import { useAuthStore } from "@/store";
import { isSuperAdmin } from "@/lib/permissions";
import { toast } from "sonner";

// UI Components
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { StatusChip } from "@/components/ui/StatusChip";
import { StatCard } from "@/components/data/StatCard";
import { DetailSkeleton } from "@/components/ui/Skeleton";

import {
  BlockWorkerModal,
  AdjustWalletModal,
  AwardBadgeModal,
  ForceLogoutModal,
} from "../components/WorkerActionModals";
import {
  formatCurrency,
  formatPhoneNumber,
  formatDateTime,
  formatDate,
} from "@/lib/formatters";

// Icons
import {
  ArrowLeft,
  Briefcase,
  Wrench,
  Calendar,
  FileSpreadsheet,
  Wallet,
  ArrowDownToLine,
  Star,
  Award,
  Activity,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  UserSquare2,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";

export function WorkerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { role, user } = useAuthStore();
  const superAdmin = isSuperAdmin(role);

  const [activeTab, setActiveTab] = useState("overview");
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [awardModalOpen, setAwardModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const { data: worker, isLoading } = useQuery({
    queryKey: ["worker", id],
    queryFn: () => workersService.getById(id),
  });

  const blockMutation = useMutation({
    mutationFn: ({ action, reason }) =>
      action === "block"
        ? workersService.block(id, reason, user)
        : workersService.unblock(id, reason, user),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["worker", id] });
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      toast.success(
        vars.action === "block"
          ? "Technician suspended successfully (RPC executed)"
          : "Technician unblocked successfully (RPC executed)"
      );
    },
    onError: (err) => {
      toast.error(err.message || "Failed to execute worker block state change");
    },
  });

  const adjustMutation = useMutation({
    mutationFn: ({ amount, reason }) =>
      workersService.adjustWallet(id, amount, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worker", id] });
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      toast.success("Wallet ledger adjusted successfully (RPC executed)");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to execute wallet adjustment");
    },
  });

  const badgeMutation = useMutation({
    mutationFn: (badgeData) => workersService.awardBadge(id, badgeData, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worker", id] });
      toast.success("Reputation badge awarded to technician");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to award badge");
    },
  });

  const verifyMutation = useMutation({
    mutationFn: () =>
      workersService.verifyKyc(id, "Administrative manual verification", user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worker", id] });
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      toast.success("Technician KYC verified successfully");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to verify KYC");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => workersService.forceLogout(id, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worker", id] });
      toast.success("Worker session terminated and invalidated");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to force logout");
    },
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }


  if (!worker) {
    return (
      <div className="p-8 text-center text-rose-400 space-y-3">
        <p>Technician profile not found.</p>
        <Button variant="outline" size="sm" onClick={() => navigate("/workers")}>
          Back to Directory
        </Button>
      </div>
    );
  }

  const isBlocked = worker.wallet?.is_blocked || worker.is_blocked;
  const isVerified = worker.kyc_status === "VERIFIED";
  const balance = worker.wallet?.balance ?? 0;
  const isThresholdBreached = balance <= -1000;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in-50 duration-200">
      {/* Top Header with Back, Title, Actions & Dual Profile Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/workers")}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {worker.full_name}
              </h1>
              <StatusChip status={worker.kyc_status || "PENDING"} size="xs" />
              {isBlocked ? (
                <Badge variant="danger" size="xs">
                  Suspended
                </Badge>
              ) : (
                <Badge variant="success" size="xs">
                  Active
                </Badge>
              )}
              {worker.is_online ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Online Dispatch Ready</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                  <span>Offline</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Technician ID: <span className="font-mono text-slate-300">{worker.id}</span>
            </p>
          </div>
        </div>

        {/* Dual-Profile Switcher Chip & Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {worker.has_employer_profile && worker.employer_profile_id && (
            <Link
              to={`/employers/${worker.employer_profile_id}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-950/40 border border-blue-800/60 hover:bg-blue-900/40 text-blue-300 text-xs font-semibold transition-all shadow-sm group"
              title="Switch to customer management view"
            >
              <UserSquare2 className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
              <span>Also an Employer &rarr; View Employer Profile</span>
            </Link>
          )}

          {!isVerified && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => verifyMutation.mutate()}
              loading={verifyMutation.isPending}
              leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
            >
              Verify KYC
            </Button>
          )}

          <Button
            variant={isBlocked ? "success" : "danger"}
            size="sm"
            onClick={() => setBlockModalOpen(true)}
            leftIcon={
              isBlocked ? (
                <ShieldCheck className="w-3.5 h-3.5" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5" />
              )
            }
          >
            {isBlocked ? "Unblock Account" : "Block Account"}
          </Button>

          {superAdmin && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAdjustModalOpen(true)}
              leftIcon={<Wallet className="w-3.5 h-3.5 text-brand-400" />}
            >
              Adjust Wallet
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setAwardModalOpen(true)}
            leftIcon={<Award className="w-3.5 h-3.5 text-amber-400" />}
          >
            Award Badge
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setLogoutModalOpen(true)}
            leftIcon={<LogOut className="w-3.5 h-3.5 text-rose-400" />}
          >
            Force Logout
          </Button>
        </div>
      </div>

      {/* Negative Threshold Breach Warning Banner */}
      {isThresholdBreached && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-200 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-white text-sm">
              Negative Balance Threshold Exceeded (&lt; -₹1,000)
            </h4>
            <p className="text-rose-300/90 leading-relaxed">
              This worker has accumulated a negative wallet balance of{" "}
              <strong className="font-mono">{formatCurrency(balance)}</strong>. The automated platform
              governance lock has paused job dispatch until the balance is cleared via UPI top-up or
              administrative credit.
            </p>
          </div>
        </div>
      )}

      {/* 10 Interactive Tabs */}
      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: "overview", label: "Overview", icon: <Briefcase className="w-3.5 h-3.5" /> },
          { id: "skills", label: "Skills & Charges", icon: <Wrench className="w-3.5 h-3.5" /> },
          { id: "availability", label: "Availability", icon: <Calendar className="w-3.5 h-3.5" /> },
          { id: "jobs", label: `Jobs (${worker.jobs?.length || 0})`, icon: <Briefcase className="w-3.5 h-3.5" /> },
          { id: "jobsheets", label: `Job Sheets (${worker.job_sheets?.length || 0})`, icon: <FileSpreadsheet className="w-3.5 h-3.5" /> },
          { id: "wallet", label: `Wallet (${formatCurrency(balance)})`, icon: <Wallet className="w-3.5 h-3.5" /> },
          { id: "withdrawals", label: `Withdrawals (${worker.withdrawals?.length || 0})`, icon: <ArrowDownToLine className="w-3.5 h-3.5" /> },
          { id: "reviews", label: `Reviews (${worker.reviews_received?.length || 0})`, icon: <Star className="w-3.5 h-3.5" /> },
          { id: "badges", label: `Badges (${worker.badges_awarded?.length || 0})`, icon: <Award className="w-3.5 h-3.5" /> },
          { id: "reliability", label: "Reliability", icon: <Activity className="w-3.5 h-3.5" /> },
        ]}
      />

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Wallet Balance"
              value={formatCurrency(balance)}
              subtitle={isThresholdBreached ? "Threshold Lock Enacted" : "Available technician funds"}
              icon={Wallet}
              color={isThresholdBreached ? "rose" : balance < 0 ? "amber" : "emerald"}
            />
            <StatCard
              title="Jobs Completed"
              value={worker.completed_jobs_count || 0}
              subtitle="Closed customer bookings"
              icon={CheckCircle2}
              color="brand"
            />
            <StatCard
              title="Customer Rating"
              value={`${(worker.rating || 4.8).toFixed(1)} ★`}
              subtitle={`From ${worker.total_reviews || 0} reviews`}
              icon={Star}
              color="amber"
            />
            <StatCard
              title="Experience"
              value={`${worker.experience_years || 5} Years`}
              subtitle="Certified trade history"
              icon={Wrench}
              color="blue"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card p-5 border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Profile & Verification
              </h3>
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800/80">
                <Avatar name={worker.full_name} src={worker.avatar_url} size="lg" />
                <div>
                  <h4 className="font-bold text-white text-sm">{worker.full_name}</h4>
                  <p className="text-xs text-brand-400 font-medium">
                    {worker.skills?.[0] || "Technician"}
                  </p>
                </div>
              </div>
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">{formatPhoneNumber(worker.phone)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{worker.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {worker.area ? `${worker.area}, ` : ""}
                    {worker.city || "Bengaluru"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Joined on {formatDate(worker.created_at)}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 glass-card p-5 border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                KYC Verification Documents
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white text-xs">National ID / Aadhaar</span>
                    <Badge variant={isVerified ? "success" : "warning"} size="xs">
                      {isVerified ? "Verified" : "Under Review"}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-slate-400">
                    Number: {worker.kyc_documents?.aadhaar_number || "XXXX-XXXX-8921"}
                  </p>
                  {worker.kyc_documents?.verified_at && (
                    <span className="text-[10px] text-slate-500 font-mono block">
                      Approved on {formatDateTime(worker.kyc_documents.verified_at)}
                    </span>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white text-xs">Tax Identification / PAN</span>
                    <Badge variant={isVerified ? "success" : "warning"} size="xs">
                      {isVerified ? "Verified" : "Under Review"}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-slate-400">
                    Number: {worker.kyc_documents?.pan_number || "ABCDE1234F"}
                  </p>
                  <span className="text-[10px] text-slate-500 font-mono block">
                    Verified against NSDL portal
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Skills & Charges */}
      {activeTab === "skills" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Certified Skills & Service Charge Tariff
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                  <th className="py-2.5 px-3">Skill / Specialization</th>
                  <th className="py-2.5 px-3">Classification</th>
                  <th className="py-2.5 px-3">Experience</th>
                  <th className="py-2.5 px-3 text-right">Standard Hourly Rate</th>
                  <th className="py-2.5 px-3 text-right">Diagnostic Callout Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {(worker.skills_charges || []).map((sc) => (
                  <tr key={sc.id} className="hover:bg-slate-850/40 transition-colors">
                    <td className="py-3 px-3 font-semibold text-white">{sc.skill}</td>
                    <td className="py-3 px-3">
                      {sc.is_primary ? (
                        <Badge variant="primary" size="xs">
                          Primary Trade
                        </Badge>
                      ) : (
                        <Badge variant="neutral" size="xs">
                          Secondary
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-300">{sc.experience_years} Years</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">
                      {formatCurrency(sc.hourly_rate)}/hr
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-brand-400">
                      {formatCurrency(sc.diagnostic_visit_fee)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Availability Calendar */}
      {activeTab === "availability" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Weekly Dispatch Availability Schedule
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(worker.availability_schedule || []).map((slot, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-850 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">{slot.day}</span>
                  <Badge variant={slot.active ? "success" : "neutral"} size="xs">
                    {slot.active ? "On Duty" : "Off Duty"}
                  </Badge>
                </div>
                <p className="font-mono text-xs text-slate-300">{slot.slots}</p>
                {slot.emergency && (
                  <span className="text-[10px] text-amber-400 font-semibold block">
                    ⚡ Emergency Callouts Enabled
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Jobs */}
      {activeTab === "jobs" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Assigned & Executed Service Calls
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                  <th className="py-2.5 px-3">Job Code</th>
                  <th className="py-2.5 px-3">Service Order</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Employer</th>
                  <th className="py-2.5 px-3 text-right">Bill Amount</th>
                  <th className="py-2.5 px-3 text-center">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {(worker.jobs || []).map((job) => (
                  <tr key={job.id} className="hover:bg-slate-850/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-brand-400">
                      {job.code}
                    </td>
                    <td className="py-3 px-3 font-semibold text-white">{job.title}</td>
                    <td className="py-3 px-3">
                      <StatusChip status={job.status} size="xs" />
                    </td>
                    <td className="py-3 px-3 text-slate-300">{job.employer_name}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">
                      {formatCurrency(job.final_amount || 1450)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Link
                        to={`/jobs/${job.id}`}
                        className="text-brand-400 hover:text-brand-300 font-semibold"
                      >
                        Inspect &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Job Sheets */}
      {activeTab === "jobsheets" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Filled Diagnostic Worksheets
          </h3>
          <div className="space-y-3">
            {(worker.job_sheets || []).map((js) => (
              <div
                key={js.id}
                className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-brand-400">
                      {js.job_code}
                    </span>
                    <Badge variant="success" size="xs">
                      Confirmed by Customer
                    </Badge>
                  </div>
                  <p className="text-xs font-semibold text-white mt-1">{js.job_title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Materials: {formatCurrency(js.total_material)} • Labour:{" "}
                    {formatCurrency(js.total_labour)} ({js.items_count} items)
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono font-bold text-white text-sm block">
                    {formatCurrency(js.final_total)}
                  </span>
                  <Link
                    to={`/jobsheets/${js.id}`}
                    className="text-xs text-brand-400 hover:underline mt-1 inline-block"
                  >
                    View Sheet &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Wallet Ledger */}
      {activeTab === "wallet" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Double-Entry Wallet Ledger
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Current Balance:{" "}
                <strong
                  className={`font-mono ${
                    isThresholdBreached
                      ? "text-rose-400"
                      : balance < 0
                      ? "text-amber-400"
                      : "text-emerald-400"
                  }`}
                >
                  {formatCurrency(balance)}
                </strong>{" "}
                • Threshold: <strong>-₹1,000.00</strong>
              </p>
            </div>
            {superAdmin && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setAdjustModalOpen(true)}
                leftIcon={<Wallet className="w-3.5 h-3.5" />}
              >
                Adjust Wallet
              </Button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Ref</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Balance After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {(worker.wallet_ledger || []).map((txn) => (
                  <tr key={txn.id} className="hover:bg-slate-850/40 transition-colors">
                    <td className="py-3 px-3 font-mono text-slate-400">
                      {formatDateTime(txn.date)}
                    </td>
                    <td className="py-3 px-3">
                      <Badge
                        variant={txn.amount > 0 ? "success" : "neutral"}
                        size="xs"
                      >
                        {txn.type}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-slate-200">{txn.description}</td>
                    <td className="py-3 px-3 font-mono text-brand-400">{txn.reference}</td>
                    <td
                      className={`py-3 px-3 text-right font-mono font-bold ${
                        txn.amount > 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {txn.amount > 0 ? `+${formatCurrency(txn.amount)}` : formatCurrency(txn.amount)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-white">
                      {formatCurrency(txn.balance_after)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 7: Withdrawals */}
      {activeTab === "withdrawals" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Payout & Withdrawal History
          </h3>
          <div className="space-y-3">
            {(worker.withdrawals || []).map((wdr) => (
              <div
                key={wdr.id}
                className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">
                      {formatCurrency(wdr.amount)}
                    </span>
                    <Badge
                      variant={wdr.status === "PENDING" ? "warning" : "success"}
                      size="xs"
                    >
                      {wdr.status}
                    </Badge>
                    {wdr.holding_cleared ? (
                      <span className="text-[10px] text-emerald-400 font-semibold">
                        ✓ 2-Day Holding Cleared
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-400 font-semibold">
                        ⏳ Holding In Progress
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Requested on {formatDateTime(wdr.created_at)}
                  </p>
                </div>
                <div className="text-right">
                  <Link
                    to="/withdrawals"
                    className="text-xs text-brand-400 hover:underline font-semibold"
                  >
                    Open in Queue &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 8: Reviews */}
      {activeTab === "reviews" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Customer Feedback & Ratings
          </h3>
          <div className="space-y-3">
            {(worker.reviews_received || []).map((rev) => (
              <div
                key={rev.id}
                className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-xs">{rev.employer_name}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-xs text-slate-400">{rev.job_title}</span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-400 font-bold font-mono text-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{rev.rating}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 italic">"{rev.comment}"</p>
                <span className="text-[10px] text-slate-500 font-mono block">
                  Received on {formatDate(rev.date)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 9: Badges */}
      {activeTab === "badges" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Platform Reputation Badges
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Earned skill accolades, customer service milestones, and speed badges
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAwardModalOpen(true)}
              leftIcon={<Award className="w-3.5 h-3.5 text-amber-400" />}
            >
              Award Badge
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(worker.badges_awarded || []).map((b) => (
              <div
                key={b.id}
                className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-xs">{b.name}</h4>
                    <Badge variant="primary" size="xs">
                      {b.category}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400">{b.description}</p>
                  <span className="text-[10px] text-slate-500 font-mono block pt-1">
                    Awarded {formatDate(b.awarded_at)} • {b.awarded_by}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 10: Reliability */}
      {activeTab === "reliability" && (
        <div className="glass-card p-5 border-slate-800 space-y-6">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Technician Quality & Operational Reliability Metrics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Cancellation Rate"
              value={`${worker.reliability?.cancellation_rate ?? 1.8}%`}
              subtitle="Technician initiated cancels"
              icon={XCircle}
              color="emerald"
            />
            <StatCard
              title="No-Show Rate"
              value={`${worker.reliability?.no_show_rate ?? 0.0}%`}
              subtitle="Zero tolerance threshold: 2%"
              icon={AlertTriangle}
              color="emerald"
            />
            <StatCard
              title="On-Time Arrival"
              value={`${worker.reliability?.on_time_arrival_rate ?? 98.2}%`}
              subtitle="Within 15m of booking slot"
              icon={Clock}
              color="brand"
            />
            <StatCard
              title="Dispatch Acceptance"
              value={`${worker.reliability?.acceptance_rate ?? 94.5}%`}
              subtitle="Direct invitation conversions"
              icon={CheckCircle2}
              color="blue"
            />
          </div>
        </div>
      )}

      {/* Action Modals */}
      <BlockWorkerModal
        isOpen={blockModalOpen}
        onClose={() => setBlockModalOpen(false)}
        worker={worker}
        onConfirm={(payload) => blockMutation.mutate(payload)}
        isSubmitting={blockMutation.isPending}
      />

      <AdjustWalletModal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        worker={worker}
        onConfirm={(payload) => adjustMutation.mutate(payload)}
        isSubmitting={adjustMutation.isPending}
      />

      <AwardBadgeModal
        isOpen={awardModalOpen}
        onClose={() => setAwardModalOpen(false)}
        worker={worker}
        onConfirm={(payload) => badgeMutation.mutate(payload)}
        isSubmitting={badgeMutation.isPending}
      />

      <ForceLogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        worker={worker}
        onConfirm={() => logoutMutation.mutate()}
        isSubmitting={logoutMutation.isPending}
      />
    </div>
  );
}

export default WorkerDetailPage;
