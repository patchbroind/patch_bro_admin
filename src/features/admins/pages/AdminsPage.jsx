import React, { useState, useMemo } from "react";
import { useAdmins } from "../hooks/useAdmins";
import AdminInviteModal from "../components/AdminInviteModal";
import AdminEditPermissionsModal from "../components/AdminEditPermissionsModal";
import { DataTable } from "@/components/data/DataTable";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { adminsService } from "@/services/adminsService";
import { useAuthStore } from "@/store";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/formatters";
import { SuperAdminNav } from "@/components/layout/SuperAdminNav";
import {
  UserPlus,
  Shield,
  KeyRound,
  Trash2,
  Sliders,
  CheckCircle,
  AlertOctagon,
  Users,
  ShieldAlert,
} from "lucide-react";

export function AdminsPage() {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { data: admins = [], isLoading } = useAdmins();

  // Filter admins
  const filteredAdmins = useMemo(() => {
    return admins.filter((a) => {
      if (roleFilter !== "ALL" && a.role !== roleFilter) return false;
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      return true;
    });
  }, [admins, roleFilter, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = admins.length;
    const superAdmins = admins.filter((a) => a.role === "super_admin").length;
    const active = admins.filter((a) => a.status === "ACTIVE").length;
    const suspended = admins.filter((a) => a.status === "SUSPENDED").length;
    return { total, superAdmins, active, suspended };
  }, [admins]);

  // Handlers
  const handleInvite = async (data, reason) => {
    try {
      await adminsService.invite(data, reason, user);
      queryClient.invalidateQueries(["admins"]);
      queryClient.invalidateQueries(["audit-logs"]);
      setInviteOpen(false);
      toast.success(`Invitation email dispatched via Edge Function to ${data.email}!`);
    } catch (e) {
      toast.error(e.message || "Failed to invite administrator");
    }
  };

  const handleUpdatePermissions = async (adminId, updatePayload, reason) => {
    try {
      await adminsService.updatePermissions(adminId, updatePayload, reason, user);
      queryClient.invalidateQueries(["admins"]);
      queryClient.invalidateQueries(["audit-logs"]);
      setEditTarget(null);
      toast.success("Administrator security permissions updated!");
    } catch (e) {
      toast.error(e.message || "Failed to update permissions");
    }
  };

  const handleStatusChange = async (reason) => {
    if (!suspendTarget) return;
    try {
      await adminsService.updateStatus(suspendTarget.id, suspendTarget.nextStatus, reason, user);
      queryClient.invalidateQueries(["admins"]);
      queryClient.invalidateQueries(["audit-logs"]);
      toast.success(`Admin account set to ${suspendTarget.nextStatus}!`);
      setSuspendTarget(null);
    } catch (e) {
      toast.error(e.message || "Failed to update admin status");
    }
  };

  const handleResetPassword = async (reason) => {
    if (!resetTarget) return;
    try {
      const res = await adminsService.resetPassword(resetTarget.id, reason, user);
      queryClient.invalidateQueries(["audit-logs"]);
      toast.success(res.message || `Password reset link sent to ${resetTarget.email}`);
      setResetTarget(null);
    } catch (e) {
      toast.error(e.message || "Failed to send reset email");
    }
  };

  const handleDelete = async (reason) => {
    if (!deleteTarget) return;
    try {
      await adminsService.delete(deleteTarget.id, reason, user);
      queryClient.invalidateQueries(["admins"]);
      queryClient.invalidateQueries(["audit-logs"]);
      toast.success(`Admin account ${deleteTarget.full_name} deleted.`);
      setDeleteTarget(null);
    } catch (e) {
      toast.error(e.message || "Failed to delete admin");
    }
  };

  const columns = [
    {
      header: "Administrator",
      accessor: "full_name",
      sortable: true,
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
            {val ? val.charAt(0).toUpperCase() : "A"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">{val}</span>
              {row.id === user?.id && (
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  YOU
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-400 block font-mono">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Role Clearance",
      accessor: "role",
      sortable: true,
      render: (val) => {
        let label = "OPERATIONS ADMIN";
        let colorClass = "bg-blue-500/20 text-blue-300 border-blue-500/40";
        if (val === "super_admin") {
          label = "SUPER ADMIN";
          colorClass = "bg-amber-500/20 text-amber-300 border-amber-500/40";
        } else if (val === "support_agent") {
          label = "SUPPORT AGENT";
          colorClass = "bg-purple-500/20 text-purple-300 border-purple-500/40";
        }
        return (
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${colorClass}`}>
            {label}
          </span>
        );
      },
    },
    {
      header: "Status",
      accessor: "status",
      sortable: true,
      render: (val) => (
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1 ${
            val === "ACTIVE"
              ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
              : "bg-rose-950 text-rose-300 border border-rose-800"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              val === "ACTIVE" ? "bg-emerald-400" : "bg-rose-400"
            }`}
          />
          {val}
        </span>
      ),
    },
    {
      header: "Permissions",
      accessor: "permissions",
      render: (val, row) => {
        if (row.role === "super_admin") {
          return (
            <span className="text-[11px] font-medium text-amber-300/90 flex items-center gap-1">
              <Shield className="w-3 h-3 text-amber-400" />
              <span>Unrestricted (All 15)</span>
            </span>
          );
        }
        if (typeof val === "object" && val !== null && !Array.isArray(val)) {
          const grantedCount = Object.keys(val).filter((k) =>
            Object.values(val[k] || {}).some(Boolean)
          ).length;
          return (
            <span className="text-[11px] text-slate-300 font-mono">
              {grantedCount} modules granted
            </span>
          );
        }
        return <span className="text-[11px] text-slate-400">Standard Ops</span>;
      },
    },
    {
      header: "Last Login",
      accessor: "last_login",
      sortable: true,
      render: (val) => (
        <span className="text-xs text-slate-400 font-mono">
          {val ? formatDateTime(val) : "Never logged in"}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: "id",
      skipExport: true,
      align: "right",
      render: (id, row) => {
        const isSelf = row.id === user?.id;

        return (
          <div className="flex items-center justify-end gap-1.5">
            {/* Edit Permissions Matrix */}
            <button
              onClick={() => setEditTarget(row)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
              title="Edit Permissions Matrix"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>

            {/* Reset Password */}
            <button
              onClick={() => setResetTarget(row)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300"
              title="Reset Password Link"
            >
              <KeyRound className="w-3.5 h-3.5" />
            </button>

            {/* Suspend / Re-activate */}
            {!isSelf && (
              row.status === "ACTIVE" ? (
                <button
                  onClick={() => setSuspendTarget({ ...row, nextStatus: "SUSPENDED" })}
                  className="px-2 py-1 rounded bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-[11px] font-semibold"
                  title="Suspend Account"
                >
                  Suspend
                </button>
              ) : (
                <button
                  onClick={() => setSuspendTarget({ ...row, nextStatus: "ACTIVE" })}
                  className="px-2 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-[11px] font-semibold"
                  title="Re-activate Account"
                >
                  Re-activate
                </button>
              )
            )}

            {/* Delete Admin */}
            {!isSelf && (
              <button
                onClick={() => setDeleteTarget(row)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400"
                title="Delete Admin Account"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Super Admin Top Navigation Bar */}
      <SuperAdminNav activeKey="admins" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              SUPER ADMIN GOVERNANCE
            </span>
            <span className="text-xs text-slate-500 font-mono">RBAC Security Layer</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight mt-1">Staff Administrator Accounts</h2>
          <p className="text-xs text-slate-400 mt-1">
            Provision back-office operations credentials, invite staff via Edge Function, and configure granular permissions.
          </p>
        </div>

        <button
          onClick={() => setInviteOpen(true)}
          className="px-4 py-2.5 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-brand-500/20 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite Administrator</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card p-4 border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Total Staff
            </span>
            <Users className="w-4 h-4 text-slate-500" />
          </div>
          <p className="text-2xl font-bold text-white font-mono mt-1">{stats.total}</p>
        </div>
        <div className="glass-card p-4 border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
              Super Admins
            </span>
            <Shield className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-amber-300 font-mono mt-1">{stats.superAdmins}</p>
        </div>
        <div className="glass-card p-4 border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
              Active Accounts
            </span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-300 font-mono mt-1">{stats.active}</p>
        </div>
        <div className="glass-card p-4 border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider">
              Suspended
            </span>
            <AlertOctagon className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-bold text-rose-300 font-mono mt-1">{stats.suspended}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Filter Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Roles</option>
            <option value="super_admin">Super Admins</option>
            <option value="admin">Operations Admins</option>
            <option value="support_agent">Support Agents</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="SUSPENDED">Suspended Only</option>
          </select>
        </div>

        {(roleFilter !== "ALL" || statusFilter !== "ALL") && (
          <button
            onClick={() => {
              setRoleFilter("ALL");
              setStatusFilter("ALL");
            }}
            className="text-xs text-brand-400 hover:text-brand-300 underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Main Table */}
      <DataTable
        data={filteredAdmins}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search by administrator name, email, or role..."
        searchKeys={["full_name", "email", "role"]}
        filename="staff_administrators"
      />

      {/* Modals */}
      <AdminInviteModal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={handleInvite}
      />

      <AdminEditPermissionsModal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        admin={editTarget}
        onSave={handleUpdatePermissions}
      />

      {/* Confirm Status Change */}
      <ConfirmDialog
        isOpen={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        onConfirm={handleStatusChange}
        title={`Set Admin to ${suspendTarget?.nextStatus}`}
        description={`Are you sure you want to change the status of ${suspendTarget?.full_name} (${suspendTarget?.email}) to ${suspendTarget?.nextStatus}?`}
        confirmText={`Confirm ${suspendTarget?.nextStatus}`}
        confirmVariant={suspendTarget?.nextStatus === "SUSPENDED" ? "danger" : "primary"}
      />

      {/* Confirm Password Reset */}
      <ConfirmDialog
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        onConfirm={handleResetPassword}
        title="Send Password Reset Link"
        description={`This will trigger an email to ${resetTarget?.email} with a secure password reset token.`}
        confirmText="Dispatch Reset Email"
        confirmVariant="warning"
      />

      {/* Confirm Delete Admin */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Permanently Delete Staff Account"
        description={`Are you certain you want to remove administrator ${deleteTarget?.full_name} (${deleteTarget?.email})? This action cannot be undone.`}
        confirmText="Permanently Delete"
        confirmVariant="danger"
      />
    </div>
  );
}

export default AdminsPage;
