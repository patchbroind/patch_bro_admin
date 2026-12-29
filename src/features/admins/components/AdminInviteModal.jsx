import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import FormField from "@/components/form/FormField";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { PERMISSION_MODULES, PERMISSION_ACTIONS } from "@/lib/constants";
import { getFullPermissions } from "@/services/api/mockData";
import { Shield, Sparkles, CheckSquare, Square, Mail } from "lucide-react";
import { toast } from "sonner";

export function AdminInviteModal({ isOpen, onClose, onInvite, isLoading }) {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    role: "admin",
    permissions: getFullPermissions(false),
  });
  const [reason, setReason] = useState("");

  // Preset configurations
  const applyPreset = (roleType) => {
    if (roleType === "super_admin") {
      setFormData((prev) => ({
        ...prev,
        role: "super_admin",
        permissions: getFullPermissions(true),
      }));
    } else if (roleType === "admin") {
      const perms = getFullPermissions(false);
      ["jobs", "jobsheets", "workers", "employers", "verifications", "wallets", "withdrawals", "disputes", "reviews", "badges", "notifications"].forEach((m) => {
        perms[m] = { view: true, create: true, edit: true, delete: false, approve: true };
      });
      setFormData((prev) => ({ ...prev, role: "admin", permissions: perms }));
    } else if (roleType === "support_agent") {
      const perms = getFullPermissions(false);
      perms.jobs = { view: true, create: false, edit: false, delete: false, approve: false };
      perms.workers = { view: true, create: false, edit: false, delete: false, approve: false };
      perms.employers = { view: true, create: false, edit: false, delete: false, approve: false };
      perms.disputes = { view: true, create: true, edit: true, delete: false, approve: true };
      perms.reviews = { view: true, create: false, edit: true, delete: true, approve: true };
      perms.notifications = { view: true, create: false, edit: false, delete: false, approve: false };
      setFormData((prev) => ({ ...prev, role: "support_agent", permissions: perms }));
    }
  };

  useEffect(() => {
    if (isOpen) {
      applyPreset("admin");
      setReason("");
    }
  }, [isOpen]);

  const handleRoleChange = (newRole) => {
    applyPreset(newRole);
  };

  // Toggle single cell
  const handleToggle = (moduleId, actionId) => {
    if (formData.role === "super_admin") return; // locked for super_admin
    setFormData((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [moduleId]: {
          ...(prev.permissions[moduleId] || {}),
          [actionId]: !prev.permissions[moduleId]?.[actionId],
        },
      },
    }));
  };

  // Toggle entire row (module)
  const toggleRow = (moduleId) => {
    if (formData.role === "super_admin") return;
    const current = formData.permissions[moduleId] || {};
    const allChecked = PERMISSION_ACTIONS.every((a) => current[a.id]);
    const updatedModule = {};
    PERMISSION_ACTIONS.forEach((a) => {
      updatedModule[a.id] = !allChecked;
    });
    setFormData((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [moduleId]: updatedModule,
      },
    }));
  };

  // Toggle entire column (action)
  const toggleColumn = (actionId) => {
    if (formData.role === "super_admin") return;
    const allChecked = PERMISSION_MODULES.every(
      (m) => formData.permissions[m.id]?.[actionId]
    );
    const updatedPermissions = { ...formData.permissions };
    PERMISSION_MODULES.forEach((m) => {
      updatedPermissions[m.id] = {
        ...(updatedPermissions[m.id] || {}),
        [actionId]: !allChecked,
      };
    });
    setFormData((prev) => ({
      ...prev,
      permissions: updatedPermissions,
    }));
  };

  const handleSelectAll = (enable) => {
    if (formData.role === "super_admin") return;
    setFormData((prev) => ({
      ...prev,
      permissions: getFullPermissions(enable),
    }));
  };

  const handleSubmit = () => {
    if (!formData.full_name.trim() || !formData.email.trim() || !reason.trim()) {
      toast.error("Please fill in all required fields and provide an audit reason.");
      return;
    }
    onInvite(formData, reason);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Invite Staff Administrator"
      subtitle="Dispatches email invite via Supabase Edge Function and configures granular security matrix."
      maxWidth="max-w-4xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Mail className="w-3.5 h-3.5 text-brand-400" />
            <span>Sends automated onboarding credentials link</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="px-5 py-2.5 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-brand-500/20 flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Send Invite & Provision</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6 max-h-[72vh] overflow-y-auto pr-1">
        {/* Basic Information */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Full Name" required>
            <Input
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="e.g. Priyesh Shah"
            />
          </FormField>
          <FormField label="Corporate Email" required>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="priyesh.ops@patchbro.in"
            />
          </FormField>
          <FormField label="Security Role" required>
            <Select
              value={formData.role}
              onChange={(e) => handleRoleChange(e.target.value)}
            >
              <option value="admin">Operations Admin</option>
              <option value="support_agent">Support & Moderation Agent</option>
              <option value="super_admin">Super Admin (Unrestricted Full Access)</option>
            </Select>
          </FormField>
        </div>

        {/* Granular Permission Matrix Grid */}
        <div className="border border-slate-800 rounded-xl bg-slate-950/60 overflow-hidden">
          <div className="p-3.5 bg-slate-900/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Granular Permission Matrix
                </h4>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {formData.role === "super_admin"
                  ? "Super Admin accounts hold permanent unrestricted permissions across all modules."
                  : "Customize capabilities per module across View, Create, Edit, Delete, and Approve."}
              </p>
            </div>

            {formData.role !== "super_admin" && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectAll(true)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1"
                >
                  <CheckSquare className="w-3 h-3 text-emerald-400" />
                  <span>Check All</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAll(false)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1"
                >
                  <Square className="w-3 h-3 text-slate-400" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("support_agent")}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-brand-400" />
                  <span>Support Preset</span>
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-900/40 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 px-4">Marketplace Module</th>
                  {PERMISSION_ACTIONS.map((action) => (
                    <th key={action.id} className="py-2.5 px-3 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span>{action.label}</span>
                        {formData.role !== "super_admin" && (
                          <button
                            type="button"
                            onClick={() => toggleColumn(action.id)}
                            className="text-[9px] text-brand-400/80 hover:text-brand-300 lowercase mt-0.5 underline"
                          >
                            all
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  {formData.role !== "super_admin" && (
                    <th className="py-2.5 px-3 text-center w-16">Row</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {PERMISSION_MODULES.map((module) => {
                  const currentMod = formData.permissions[module.id] || {};
                  return (
                    <tr
                      key={module.id}
                      className="hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="py-2.5 px-4 font-medium text-slate-200">
                        {module.label}
                      </td>
                      {PERMISSION_ACTIONS.map((action) => {
                        const isChecked = Boolean(currentMod[action.id]);
                        return (
                          <td key={action.id} className="py-2.5 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={formData.role === "super_admin"}
                              onChange={() => handleToggle(module.id, action.id)}
                              className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-brand-500 focus:ring-brand-500/20 cursor-pointer disabled:opacity-75"
                            />
                          </td>
                        );
                      })}
                      {formData.role !== "super_admin" && (
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => toggleRow(module.id)}
                            className="text-[10px] text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700"
                            title="Toggle all actions for this module"
                          >
                            toggle
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Compliance Requirement */}
        <FormField
          label="Mandatory Audit Compliance Reason"
          helper="Recorded in immutable compliance trail with your signature and IP address."
          required
        >
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Operations staff onboarding approved under Ticket #OPS-4412"
          />
        </FormField>
      </div>
    </Modal>
  );
}

export default AdminInviteModal;
