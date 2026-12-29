import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { employersService } from "@/services/employersService";
import { useAuthStore } from "@/store";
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
  SuspendEmployerModal,
  SendNotificationModal,
} from "../components/EmployerActionModals";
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
  CreditCard,
  Star,
  XCircle,
  History,
  ShieldAlert,
  ShieldCheck,
  Bell,
  Sparkles,
  ExternalLink,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Wrench,
  CheckCircle2,
} from "lucide-react";

export function EmployerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState("overview");
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);

  const { data: employer, isLoading } = useQuery({
    queryKey: ["employer", id],
    queryFn: () => employersService.getById(id),
  });

  const updateMutation = useMutation({
    mutationFn: (updates) => employersService.update(id, updates, user),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["employer", id] });
      queryClient.invalidateQueries({ queryKey: ["employers"] });
      toast.success("Employer account updated successfully");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update employer account");
    },
  });

  const notificationMutation = useMutation({
    mutationFn: (notification) =>
      employersService.sendNotification(id, notification, user),
    onSuccess: () => {
      toast.success("Push notification dispatched to employer device");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to send notification");
    },
  });

  const toggleTrusted = () => {
    const nextVal = !employer?.is_trusted;
    updateMutation.mutate({
      is_trusted: nextVal,
      reason: nextVal ? "Granted Trusted Customer badge" : "Revoked Trusted status",
    });
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }


  if (!employer) {
    return (
      <div className="p-8 text-center text-rose-400 space-y-3">
        <p>Employer profile not found.</p>
        <Button variant="outline" size="sm" onClick={() => navigate("/employers")}>
          Back to Directory
        </Button>
      </div>
    );
  }

  const isSuspended = employer.status === "suspended";

  return (
    <div className="space-y-6 pb-12 animate-in fade-in-50 duration-200">
      {/* Top Bar with Back, Title, Actions & Dual Profile Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/employers")}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {employer.full_name}
              </h1>
              <Badge variant={isSuspended ? "danger" : "success"} size="xs">
                {isSuspended ? "Suspended" : "Active Customer"}
              </Badge>
              {employer.is_trusted && (
                <Badge variant="primary" size="xs">
                  Trusted Employer
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Customer ID: <span className="font-mono text-slate-300">{employer.id}</span>
            </p>
          </div>
        </div>

        {/* Dual-Profile Switcher Chip */}
        <div className="flex flex-wrap items-center gap-2.5">
          {employer.has_worker_profile && employer.worker_profile_id && (
            <Link
              to={`/workers/${employer.worker_profile_id}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-950/40 border border-purple-800/60 hover:bg-purple-900/40 text-purple-300 text-xs font-semibold transition-all shadow-sm group"
              title="Switch to technician management view"
            >
              <Wrench className="w-3.5 h-3.5 text-purple-400 group-hover:rotate-12 transition-transform" />
              <span>Also a Skilled Worker &rarr; View Worker Profile</span>
            </Link>
          )}

          {/* Action Buttons */}
          <Button
            variant={employer.is_trusted ? "outline" : "secondary"}
            size="sm"
            onClick={toggleTrusted}
            leftIcon={<Sparkles className="w-3.5 h-3.5 text-amber-400" />}
          >
            {employer.is_trusted ? "Revoke Trusted" : "Mark as Trusted"}
          </Button>

          <Button
            variant={isSuspended ? "success" : "danger"}
            size="sm"
            onClick={() => setSuspendModalOpen(true)}
            leftIcon={
              isSuspended ? (
                <ShieldCheck className="w-3.5 h-3.5" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5" />
              )
            }
          >
            {isSuspended ? "Reactivate Account" : "Suspend Account"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setNotificationModalOpen(true)}
            leftIcon={<Bell className="w-3.5 h-3.5 text-brand-400" />}
          >
            Notify
          </Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: "overview", label: "Overview", icon: <Briefcase className="w-3.5 h-3.5" /> },
          { id: "jobs", label: `Jobs (${employer.jobs?.length || 0})`, icon: <Briefcase className="w-3.5 h-3.5" /> },
          { id: "payments", label: `Payments (${employer.payments?.length || 0})`, icon: <CreditCard className="w-3.5 h-3.5" /> },
          { id: "reviews", label: `Reviews Given (${employer.reviews_given?.length || 0})`, icon: <Star className="w-3.5 h-3.5" /> },
          { id: "cancellations", label: `Cancellations (${employer.cancellations?.length || 0})`, icon: <XCircle className="w-3.5 h-3.5" /> },
          { id: "activity", label: "Activity Timeline", icon: <History className="w-3.5 h-3.5" /> },
        ]}
      />

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Spent"
              value={formatCurrency(employer.total_spent || 0)}
              subtitle="Lifetime bookings value"
              icon={CreditCard}
              color="brand"
            />
            <StatCard
              title="Completed Bookings"
              value={employer.completed || employer.total_jobs || 0}
              subtitle="Service calls closed"
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              title="Cancellations"
              value={employer.cancelled || employer.cancellations?.length || 0}
              subtitle="Orders cancelled"
              icon={XCircle}
              color="rose"
            />
            <StatCard
              title="Customer Rating"
              value={`${employer.rating || 4.9} ★`}
              subtitle="Technician feedback score"
              icon={Star}
              color="amber"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card p-5 border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Profile Information
              </h3>
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800/80">
                <Avatar name={employer.full_name} src={employer.avatar_url} size="lg" />
                <div>
                  <h4 className="font-bold text-white text-sm">{employer.full_name}</h4>
                  <p className="text-xs text-slate-400">Employer Account</p>
                </div>
              </div>
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">{formatPhoneNumber(employer.phone)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{employer.email}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-400 leading-relaxed">
                    {employer.address || "Bengaluru, Karnataka"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Joined on {formatDate(employer.created_at)}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 glass-card p-5 border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Recent Order Activity
              </h3>
              <div className="space-y-2">
                {(employer.jobs || []).slice(0, 3).map((job) => (
                  <div
                    key={job.id}
                    className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-400">
                          {job.code}
                        </span>
                        <StatusChip status={job.status} size="xs" />
                      </div>
                      <p className="text-xs text-white font-medium mt-1">{job.title}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-white text-xs block">
                        {formatCurrency(job.final_amount || 1450)}
                      </span>
                      <Link
                        to={`/jobs/${job.id}`}
                        className="text-xs text-brand-400 hover:underline flex items-center gap-1 mt-1 justify-end"
                      >
                        <span>Inspect</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Jobs */}
      {activeTab === "jobs" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            All Service Booking Orders
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                  <th className="py-2.5 px-3">Job Code</th>
                  <th className="py-2.5 px-3">Service Request</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Assigned Worker</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {(employer.jobs || []).map((job) => (
                  <tr key={job.id} className="hover:bg-slate-850/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-brand-400">
                      {job.code}
                    </td>
                    <td className="py-3 px-3 font-semibold text-white">{job.title}</td>
                    <td className="py-3 px-3 text-slate-300">{job.category || "General"}</td>
                    <td className="py-3 px-3">
                      <StatusChip status={job.status} size="xs" />
                    </td>
                    <td className="py-3 px-3 text-slate-300">
                      {job.worker_name || "Unassigned"}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">
                      {formatCurrency(job.final_amount || 1450)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Link
                        to={`/jobs/${job.id}`}
                        className="text-brand-400 hover:text-brand-300 font-semibold"
                      >
                        Details &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Payments */}
      {activeTab === "payments" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Payments Ledger
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                  <th className="py-2.5 px-3">Payment Ref</th>
                  <th className="py-2.5 px-3">Job Code</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Platform Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {(employer.payments || []).map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-850/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-semibold text-white">
                      {pay.code}
                    </td>
                    <td className="py-3 px-3 font-mono text-brand-400">{pay.job_code}</td>
                    <td className="py-3 px-3">
                      <Badge variant="neutral" size="xs">
                        {pay.method}
                      </Badge>
                    </td>
                    <td className="py-3 px-3">
                      <Badge variant="success" size="xs">
                        {pay.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-400">
                      {formatDateTime(pay.paid_at)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">
                      {formatCurrency(pay.amount)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-brand-400">
                      {formatCurrency(pay.platform_fee)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Reviews Given */}
      {activeTab === "reviews" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Reviews & Ratings Given to Technicians
          </h3>
          <div className="space-y-3">
            {(employer.reviews_given || []).map((rev) => (
              <div
                key={rev.id}
                className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-xs">{rev.worker_name}</span>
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
                  Submitted {formatDate(rev.date)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Cancellations */}
      {activeTab === "cancellations" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Order Cancellations
          </h3>
          <div className="space-y-3">
            {(employer.cancellations || []).map((can) => (
              <div
                key={can.id}
                className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-brand-400">
                      {can.job_code}
                    </span>
                    <Badge variant="danger" size="xs">
                      Cancelled
                    </Badge>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    {formatDateTime(can.cancelled_at)}
                  </span>
                </div>
                <p className="text-xs text-white font-medium">{can.job_title}</p>
                <p className="text-xs text-slate-400">
                  <strong>Stated Reason:</strong> {can.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Activity */}
      {activeTab === "activity" && (
        <div className="glass-card p-5 border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Account Activity Timeline
          </h3>
          <div className="space-y-3">
            {(employer.activity || []).map((act) => (
              <div
                key={act.id}
                className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-850 flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-brand-400 shrink-0 mt-0.5">
                  <History className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-white">{act.title}</h4>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {formatDateTime(act.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{act.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Modals */}
      <SuspendEmployerModal
        isOpen={suspendModalOpen}
        onClose={() => setSuspendModalOpen(false)}
        employer={employer}
        onConfirm={(updates) => updateMutation.mutate(updates)}
        isSuspending={updateMutation.isPending}
      />

      <SendNotificationModal
        isOpen={notificationModalOpen}
        onClose={() => setNotificationModalOpen(false)}
        employer={employer}
        onSend={(payload) => notificationMutation.mutate(payload)}
        isSending={notificationMutation.isPending}
      />
    </div>
  );
}

export default EmployerDetailPage;
