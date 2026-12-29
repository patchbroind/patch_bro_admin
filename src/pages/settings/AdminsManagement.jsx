import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/services/api/marketplaceApi";
import { useAuthStore } from "@/stores/authStore";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { FormField, Input, Select } from "@/components/common/FormControls";
import { formatDateTime } from "@/lib/formatters";
import { toast } from "sonner";
import {
  Shield,
  UserPlus,
  UserCheck,
  UserX,
  Lock,
  Mail,
  User,
} from "lucide-react";

export default function AdminsManagement() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [newAdmin, setNewAdmin] = useState({
    full_name: "",
    email: "",
    role: "admin",
  });
  const [creationReason, setCreationReason] = useState("");

  const { data: admins = [], isLoading } = useQuery({
    queryKey: ["admins"],
    queryFn: () => marketplaceApi.getAdmins(),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      marketplaceApi.createAdmin(newAdmin, creationReason, user),
    onSuccess: () => {
      queryClient.invalidateQueries(["admins"]);
      setCreateModalOpen(false);
      setNewAdmin({ full_name: "", email: "", role: "admin" });
      setCreationReason("");
      toast.success("New administrator account created!");
    },
    onError: (err) => toast.error(err.message || "Failed to create admin"),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status, reason }) =>
      marketplaceApi.updateAdminStatus(id, status, reason, user),
    onSuccess: () => {
      queryClient.invalidateQueries(["admins"]);
      setSuspendTarget(null);
      toast.success("Administrator account status updated!");
    },
    onError: (err) => toast.error(err.message || "Failed to update admin"),
  });

  const columns = [
    {
      header: "Administrator",
      accessor: "full_name",
      sortable: true,
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-amber-400 text-xs">
            {val.charAt(0)}
          </div>
          <div>
            <span className="font-semibold text-white">{val}</span>
            <span className="text-[11px] text-slate-400 block">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Role",
      accessor: "role",
      sortable: true,
      render: (val) => (
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
            val === "super_admin"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              : "bg-blue-500/20 text-blue-300 border border-blue-500/40"
          }`}
        >
          {val === "super_admin" ? "SUPER ADMIN" : "ADMIN"}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      sortable: true,
      render: (val) => (
        <span
          className={`px-2 py-0.5 rounded text-xs font-semibold ${
            val === "ACTIVE"
              ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
              : "bg-rose-950 text-rose-300 border border-rose-800"
          }`}
        >
          {val}
        </span>
      ),
    },
    {
      header: "Last Active",
      accessor: "last_login",
      sortable: true,
      render: (val) => (
        <span className="text-xs text-slate-400">{val ? formatDateTime(val) : "Never"}</span>
      ),
    },
    {
      header: "Actions",
      accessor: "id",
      skipExport: true,
      align: "center",
      render: (id, row) => {
        if (row.id === user?.id) {
          return <span className="text-[10px] text-slate-500 italic">Current Session</span>;
        }

        return row.status === "ACTIVE" ? (
          <button
            onClick={() => setSuspendTarget({ ...row, nextStatus: "SUSPENDED" })}
            className="px-2.5 py-1 rounded bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-xs font-semibold transition-colors"
          >
            Suspend
          </button>
        ) : (
          <button
            onClick={() => setSuspendTarget({ ...row, nextStatus: "ACTIVE" })}
            className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold transition-colors"
          >
            Re-activate
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              SUPER ADMIN ACCESS ONLY
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
            Administrators & Role Assignments
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Provision staff permissions, manage operations accounts, and suspend compromised credentials.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-amber-500/20 flex items-center gap-2 self-start sm:self-center"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Administrator</span>
        </button>
      </div>

      <DataTable
        data={admins}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search administrators by name or email..."
        searchKeys={["full_name", "email", "role"]}
      />

      {/* Create Admin Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Provision Administrator Account"
        subtitle="Staff member will receive credentials to access the Patch Bro back-office."
        footer={
          <>
            <button
              onClick={() => setCreateModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (!newAdmin.full_name || !newAdmin.email || !creationReason) {
                  toast.error("Please fill in all fields and provide an audit reason.");
                  return;
                }
                createMutation.mutate();
              }}
              disabled={createMutation.isPending}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 disabled:opacity-50"
            >
              Create Administrator
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Full Name" required>
            <Input
              value={newAdmin.full_name}
              onChange={(e) =>
                setNewAdmin({ ...newAdmin, full_name: e.target.value })
              }
              placeholder="e.g. Anand Kumar"
            />
          </FormField>

          <FormField label="Corporate Email Address" required>
            <Input
              type="email"
              value={newAdmin.email}
              onChange={(e) =>
                setNewAdmin({ ...newAdmin, email: e.target.value })
              }
              placeholder="anand.ops@patchbro.in"
            />
          </FormField>

          <FormField label="Platform Role" required>
            <Select
              value={newAdmin.role}
              onChange={(e) =>
                setNewAdmin({ ...newAdmin, role: e.target.value })
              }
            >
              <option value="admin">Admin (Operations, Jobs, Wallets, Disputes)</option>
              <option value="super_admin">Super Admin (Full Platform & Economics Control)</option>
            </Select>
          </FormField>

          <FormField
            label="Mandatory Audit Reason"
            helper="Compliance justification for provisioning access."
            required
          >
            <Input
              value={creationReason}
              onChange={(e) => setCreationReason(e.target.value)}
              placeholder="e.g. New Bengaluru operations dispute lead onboarded"
            />
          </FormField>
        </div>
      </Modal>

      {/* Suspend / Re-activate Dialog */}
      {suspendTarget && (
        <ConfirmDialog
          isOpen={Boolean(suspendTarget)}
          onClose={() => setSuspendTarget(null)}
          onConfirm={(reason) =>
            statusMutation.mutate({
              id: suspendTarget.id,
              status: suspendTarget.nextStatus,
              reason,
            })
          }
          title={`Confirm Administrator Account ${suspendTarget.nextStatus}`}
          description={`You are changing the account status of ${suspendTarget.full_name} to ${suspendTarget.nextStatus}.`}
          confirmText={`Confirm ${suspendTarget.nextStatus}`}
          confirmVariant={suspendTarget.nextStatus === "SUSPENDED" ? "danger" : "primary"}
          isLoading={statusMutation.isPending}
        />
      )}
    </div>
  );
}
