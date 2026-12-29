import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import FormField from "@/components/form/FormField";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { PERMISSION_MODULES, PERMISSION_ACTIONS } from "@/lib/constants";
import { getFullPermissions } from "@/services/api/mockData";
import { Shield, Sparkles, CheckSquare, Square, Save } from "lucide-react";
import { toast } from "sonner";

export function AdminEditPermissionsModal({ isOpen, onClose, admin, onSave, isLoading }) {
  const [role, setRole] = useState("admin");
  const [permissions, setPermissions] = useState({});
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (admin) {
      setRole(admin.role || "admin");
      if (admin.role === "super_admin") {
        setPermissions(getFullPermissions(true));
      } else if (typeof admin.permissions === "object" && !Array.isArray(admin.permissions)) {
        // Merge with full structure to ensure all keys exist
        const base = getFullPermissions(false);
        Object.keys(admin.permissions).forEach((k) => {
          base[k] = { ...base[k], ...admin.permissions[k] };
        });
        setPermissions(base);
      } else {
        setPermissions(getFullPermissions(false));
      }
      setReason("");
    }
  }, [admin, isOpen]);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    if (newRole === "super_admin") {
      setPermissions(getFullPermissions(true));
    }
  };

  const handleToggle = (moduleId, actionId) => {
    if (role === "super_admin") return;
    setPermissions((prev) => ({
      ...prev,
      [moduleId]: {
        ...(prev[moduleId] || {}),
        [actionId]: !prev[moduleId]?.[actionId],
      },
    }));
  };

  const toggleRow = (moduleId) => {
    if (role === "super_admin") return;
    const current = permissions[moduleId] || {};
    const allChecked = PERMISSION_ACTIONS.every((a) => current[a.id]);
    const updatedModule = {};
    PERMISSION_ACTIONS.forEach((a) => {
      updatedModule[a.id] = !allChecked;
    });
    setPermissions((prev) => ({
      ...prev,
      [moduleId]: updatedModule,
    }));
  };

  const toggleColumn = (actionId) => {
    if (role === "super_admin") return;
    const allChecked = PERMISSION_MODULES.every((m) => permissions[m.id]?.[actionId]);
    const updated = { ...permissions };
    PERMISSION_MODULES.forEach((m) => {
      updated[m.id] = {
        ...(updated[m.id] || {}),
        [actionId]: !allChecked,
      };
    });
    setPermissions(updated);
  };

  const handleSelectAll = (enable) => {
    if (role === "super_admin") return;
    setPermissions(getFullPermissions(enable));
  };

  const handleSubmit = () => {
    if (!reason.trim()) {
      toast.error("Please provide an audit justification reason.");
      return;
    }
    onSave(admin.id, { role, permissions }, reason);
  };

  if (!admin) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Edit Permissions: ${admin.full_name}`}
      subtitle={`Email: ${admin.email} • ID: ${admin.id}`}
      maxWidth="max-w-4xl"
      footer={
        <div className="flex items-center justify-end gap-2 w-full">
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
            <Save className="w-3.5 h-3.5" />
            <span>Update Permissions & Write Audit</span>
          </button>
        </div>
      }
    >
      <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
        {/* Role Select */}
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-white block">Security Clearance Role</span>
            <span className="text-[11px] text-slate-400">
              Sets baseline authority for this account.
            </span>
          </div>
          <div className="w-64">
            <Select value={role} onChange={(e) => handleRoleChange(e.target.value)}>
              <option value="admin">Operations Admin</option>
              <option value="support_agent">Support & Moderation Agent</option>
              <option value="super_admin">Super Admin (Unrestricted)</option>
            </Select>
          </div>
        </div>

        {/* Matrix Grid */}
        <div className="border border-slate-800 rounded-xl bg-slate-950/60 overflow-hidden">
          <div className="p-3.5 bg-slate-900/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-brand-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Module × Action Permission Matrix
              </h4>
            </div>

            {role !== "super_admin" && (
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
                        {role !== "super_admin" && (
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
                  {role !== "super_admin" && (
                    <th className="py-2.5 px-3 text-center w-16">Row</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {PERMISSION_MODULES.map((module) => {
                  const currentMod = permissions[module.id] || {};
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
                              disabled={role === "super_admin"}
                              onChange={() => handleToggle(module.id, action.id)}
                              className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-brand-500 focus:ring-brand-500/20 cursor-pointer disabled:opacity-75"
                            />
                          </td>
                        );
                      })}
                      {role !== "super_admin" && (
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => toggleRow(module.id)}
                            className="text-[10px] text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700"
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

        {/* Audit Compliance Reason */}
        <FormField label="Mandatory Audit Justification" required>
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Granted financial approval authority following compliance sign-off"
          />
        </FormField>
      </div>
    </Modal>
  );
}

export default AdminEditPermissionsModal;
