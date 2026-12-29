import React, { useState, useEffect } from "react";
import FormField from "@/components/form/FormField";
import Input from "@/components/ui/Input";
import Switch from "@/components/ui/Switch";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { formatDateTime, formatCurrency } from "@/lib/formatters";
import {
  Save,
  Coins,
  Cpu,
  ClockAlert,
  MapPin,
  ShieldCheck,
  Plus,
  Trash2,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  History,
} from "lucide-react";

export function PlatformSettingsForm({ initialData, onSave, isLoading }) {
  const [activeTab, setActiveTab] = useState("economics");
  const [formData, setFormData] = useState({
    platform_fee_percent: 15.0,
    negative_balance_threshold: -1000,
    withdrawal_holding_days: 2,
    min_withdrawal_amount: 500,
    max_withdrawal_amount: 50000,
    auto_block_negative_wallets: true,

    invitation_expiry_minutes: 15,
    max_invitations_per_job: 5,
    matching_top_n_workers: 5,
    matching_weights: {
      rating: 25,
      jobs: 15,
      distance: 20,
      availability: 15,
      charge: 10,
      reliability: 10,
      responsiveness: 5,
    },

    cancellation_windows: {
      free_cancellation_minutes: 10,
      worker_arrival_grace_minutes: 15,
      late_cancellation_window_hours: 2,
    },
    penalty_amounts: {
      worker_cancellation: 150,
      employer_late_cancellation: 100,
      dispute_fault_surcharge: 200,
    },

    supported_cities: [
      { id: "blr", name: "Bengaluru", state: "Karnataka", active: true },
      { id: "mum", name: "Mumbai", state: "Maharashtra", active: true },
      { id: "del", name: "Delhi-NCR", state: "Delhi", active: true },
      { id: "hyd", name: "Hyderabad", state: "Telangana", active: true },
      { id: "chn", name: "Chennai", state: "Tamil Nadu", active: false },
      { id: "pun", name: "Pune", state: "Maharashtra", active: true },
    ],

    maintenance_mode: {
      enabled: false,
      message: "Patchbro is undergoing scheduled maintenance. Services will resume shortly.",
      allowed_ips: ["103.21.244.18", "127.0.0.1"],
    },
    app_version_gating: {
      min_android_version: "2.4.0",
      latest_android_version: "2.5.1",
      min_ios_version: "2.2.0",
      latest_ios_version: "2.3.0",
      force_update_enabled: true,
    },
    _metadata: {},
  });

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [newCity, setNewCity] = useState({ name: "", state: "" });
  const [newIp, setNewIp] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        ...initialData,
        matching_weights: {
          ...prev.matching_weights,
          ...(initialData.matching_weights || {}),
        },
        cancellation_windows: {
          ...prev.cancellation_windows,
          ...(initialData.cancellation_windows || {}),
        },
        penalty_amounts: {
          ...prev.penalty_amounts,
          ...(initialData.penalty_amounts || {}),
        },
        supported_cities: initialData.supported_cities || prev.supported_cities,
        maintenance_mode: {
          ...prev.maintenance_mode,
          ...(initialData.maintenance_mode || {}),
        },
        app_version_gating: {
          ...prev.app_version_gating,
          ...(initialData.app_version_gating || {}),
        },
        _metadata: initialData._metadata || {},
      }));
    }
  }, [initialData]);

  // Calculate normalized matching weight percentages
  const weights = formData.matching_weights || {};
  const totalWeight =
    (weights.rating || 0) +
    (weights.jobs || 0) +
    (weights.distance || 0) +
    (weights.availability || 0) +
    (weights.charge || 0) +
    (weights.reliability || 0) +
    (weights.responsiveness || 0) || 100;

  const getNormPercent = (w) => Math.round(((weights[w] || 0) / totalWeight) * 100);

  // Simulated worker score based on active weights
  const sampleWorkerScore = Math.round(
    ((weights.rating || 0) * 0.95 +
      (weights.jobs || 0) * 0.85 +
      (weights.distance || 0) * 0.9 +
      (weights.availability || 0) * 1.0 +
      (weights.charge || 0) * 0.8 +
      (weights.reliability || 0) * 0.92 +
      (weights.responsiveness || 0) * 0.88) /
      (totalWeight / 100)
  );

  // City handlers
  const handleToggleCity = (id) => {
    setFormData((prev) => ({
      ...prev,
      supported_cities: prev.supported_cities.map((c) =>
        c.id === id ? { ...c, active: !c.active } : c
      ),
    }));
  };

  const handleAddCity = () => {
    if (!newCity.name.trim() || !newCity.state.trim()) return;
    const cityObj = {
      id: `city-${Date.now()}`,
      name: newCity.name.trim(),
      state: newCity.state.trim(),
      active: true,
    };
    setFormData((prev) => ({
      ...prev,
      supported_cities: [...prev.supported_cities, cityObj],
    }));
    setNewCity({ name: "", state: "" });
  };

  const handleRemoveCity = (id) => {
    setFormData((prev) => ({
      ...prev,
      supported_cities: prev.supported_cities.filter((c) => c.id !== id),
    }));
  };

  // IP handler
  const handleAddIp = () => {
    if (!newIp.trim()) return;
    setFormData((prev) => ({
      ...prev,
      maintenance_mode: {
        ...prev.maintenance_mode,
        allowed_ips: [...(prev.maintenance_mode.allowed_ips || []), newIp.trim()],
      },
    }));
    setNewIp("");
  };

  const handleRemoveIp = (ip) => {
    setFormData((prev) => ({
      ...prev,
      maintenance_mode: {
        ...prev.maintenance_mode,
        allowed_ips: (prev.maintenance_mode.allowed_ips || []).filter((i) => i !== ip),
      },
    }));
  };

  const handleConfirm = (reason) => {
    onSave(formData, reason);
    setConfirmOpen(false);
  };

  // Helper to render metadata info box
  const renderMeta = (key) => {
    const meta = formData._metadata?.[key];
    if (!meta) return null;
    return (
      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-900/60 px-2.5 py-1 rounded-md border border-slate-800 shrink-0">
        <History className="w-3 h-3 text-brand-400" />
        <span>
          Last updated by <strong className="text-slate-200">{meta.updated_by}</strong> on{" "}
          {formatDateTime(meta.updated_at)}
        </span>
      </div>
    );
  };

  const tabs = [
    { id: "economics", label: "Economics & Escrow", icon: Coins },
    { id: "matching", label: "Matching & Weights", icon: Cpu },
    { id: "cancellations", label: "Cancellation & Penalties", icon: ClockAlert },
    { id: "cities", label: "Supported Cities", icon: MapPin },
    { id: "ops", label: "Maintenance & App Version", icon: ShieldCheck },
  ];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setConfirmOpen(true);
      }}
      className="space-y-6"
    >
      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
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

      {/* Tab 1: Platform Economics */}
      {activeTab === "economics" && (
        <div className="glass-card p-6 border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <Coins className="w-4 h-4 text-brand-400" />
                <span>Marketplace Take-Rate & Escrow Protection</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Regulate platform commission percentage, negative balance thresholds, and cool-off holding periods.
              </p>
            </div>
            {renderMeta("platform_fee_percent")}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField
              label="Platform Fee Percentage (%)"
              helper="Marketplace commission automatically calculated on each completed job quote."
              required
            >
              <div className="space-y-2">
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  value={formData.platform_fee_percent}
                  onChange={(e) =>
                    setFormData({ ...formData, platform_fee_percent: parseFloat(e.target.value) || 0 })
                  }
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>Current Take-rate: {formData.platform_fee_percent}%</span>
                  <span>Worker Share: {Math.max(0, 100 - formData.platform_fee_percent)}%</span>
                </div>
              </div>
            </FormField>

            <FormField
              label="Negative Balance Block Threshold (₹)"
              helper="Worker wallet limit beyond which dispatch engine halts new invitations (e.g. -1000)."
              required
            >
              <Input
                type="number"
                value={formData.negative_balance_threshold}
                onChange={(e) =>
                  setFormData({ ...formData, negative_balance_threshold: parseFloat(e.target.value) || 0 })
                }
              />
            </FormField>

            <FormField
              label="Withdrawal Holding Period (Days)"
              helper="Mandatory cool-off window for online payments prior to Razorpay payout approval."
              required
            >
              <Input
                type="number"
                min="0"
                max="30"
                value={formData.withdrawal_holding_days}
                onChange={(e) =>
                  setFormData({ ...formData, withdrawal_holding_days: parseInt(e.target.value, 10) || 0 })
                }
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Min Withdrawal (₹)" required>
                <Input
                  type="number"
                  value={formData.min_withdrawal_amount}
                  onChange={(e) =>
                    setFormData({ ...formData, min_withdrawal_amount: parseFloat(e.target.value) || 0 })
                  }
                />
              </FormField>
              <FormField label="Max Withdrawal (₹)" required>
                <Input
                  type="number"
                  value={formData.max_withdrawal_amount}
                  onChange={(e) =>
                    setFormData({ ...formData, max_withdrawal_amount: parseFloat(e.target.value) || 0 })
                  }
                />
              </FormField>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <Switch
              checked={formData.auto_block_negative_wallets}
              onChange={(val) => setFormData({ ...formData, auto_block_negative_wallets: val })}
              label="Enforce Automated Threshold Lockout"
              description="Automatically trigger immutable wallet blocks whenever worker cash collection exceeds negative threshold."
            />
          </div>
        </div>
      )}

      {/* Tab 2: Matching Algorithm & Weights */}
      {activeTab === "matching" && (
        <div className="glass-card p-6 border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <Cpu className="w-4 h-4 text-brand-400" />
                <span>Dispatch Engine & 7-Factor Matching Weight Sliders</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Tune rank scoring factors for worker job dispatching. Weights are normalized automatically.
              </p>
            </div>
            {renderMeta("matching_weights")}
          </div>

          {/* Engine Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Top-N Dispatched Candidates" helper="Highest ranked candidates sent invitations." required>
              <Input
                type="number"
                min="1"
                max="20"
                value={formData.matching_top_n_workers}
                onChange={(e) =>
                  setFormData({ ...formData, matching_top_n_workers: parseInt(e.target.value, 10) || 5 })
                }
              />
            </FormField>

            <FormField label="Invitation Expiry Window (Min)" helper="Time before unaccepted invite auto-expires." required>
              <Input
                type="number"
                min="5"
                max="120"
                value={formData.invitation_expiry_minutes}
                onChange={(e) =>
                  setFormData({ ...formData, invitation_expiry_minutes: parseInt(e.target.value, 10) || 15 })
                }
              />
            </FormField>

            <FormField label="Max Invites Per Job" helper="Hard cap of workers invited per job order." required>
              <Input
                type="number"
                min="1"
                max="25"
                value={formData.max_invitations_per_job}
                onChange={(e) =>
                  setFormData({ ...formData, max_invitations_per_job: parseInt(e.target.value, 10) || 5 })
                }
              />
            </FormField>
          </div>

          {/* Normalized Weight Bar */}
          <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-brand-400" />
                <span>Relative Weight Share Visualization</span>
              </span>
              <span className="text-slate-400 font-mono text-[11px]">Normalized Sum = 100%</span>
            </div>

            <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-slate-950 border border-slate-800">
              <div style={{ width: `${getNormPercent("rating")}%` }} className="bg-amber-400" title={`Rating: ${getNormPercent("rating")}%`} />
              <div style={{ width: `${getNormPercent("distance")}%` }} className="bg-blue-400" title={`Distance: ${getNormPercent("distance")}%`} />
              <div style={{ width: `${getNormPercent("jobs")}%` }} className="bg-emerald-400" title={`Jobs: ${getNormPercent("jobs")}%`} />
              <div style={{ width: `${getNormPercent("availability")}%` }} className="bg-purple-400" title={`Availability: ${getNormPercent("availability")}%`} />
              <div style={{ width: `${getNormPercent("charge")}%` }} className="bg-cyan-400" title={`Pricing: ${getNormPercent("charge")}%`} />
              <div style={{ width: `${getNormPercent("reliability")}%` }} className="bg-rose-400" title={`Reliability: ${getNormPercent("reliability")}%`} />
              <div style={{ width: `${getNormPercent("responsiveness")}%` }} className="bg-indigo-400" title={`Responsiveness: ${getNormPercent("responsiveness")}%`} />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1 text-slate-300"><span className="w-2 h-2 rounded-full bg-amber-400" /> Rating ({getNormPercent("rating")}%)</span>
              <span className="flex items-center gap-1 text-slate-300"><span className="w-2 h-2 rounded-full bg-blue-400" /> Distance ({getNormPercent("distance")}%)</span>
              <span className="flex items-center gap-1 text-slate-300"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Jobs ({getNormPercent("jobs")}%)</span>
              <span className="flex items-center gap-1 text-slate-300"><span className="w-2 h-2 rounded-full bg-purple-400" /> Availability ({getNormPercent("availability")}%)</span>
              <span className="flex items-center gap-1 text-slate-300"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Charge ({getNormPercent("charge")}%)</span>
              <span className="flex items-center gap-1 text-slate-300"><span className="w-2 h-2 rounded-full bg-rose-400" /> Reliability ({getNormPercent("reliability")}%)</span>
              <span className="flex items-center gap-1 text-slate-300"><span className="w-2 h-2 rounded-full bg-indigo-400" /> Responsiveness ({getNormPercent("responsiveness")}%)</span>
            </div>
          </div>

          {/* 7 Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: "rating", label: "Worker Customer Rating", desc: "Favor 4.8+ rated professionals" },
              { id: "distance", label: "Geographic Proximity (Distance)", desc: "Minimize worker travel time" },
              { id: "jobs", label: "Historical Jobs Completed", desc: "Prioritize seasoned experienced tradespeople" },
              { id: "availability", label: "Live Online & Instant Availability", desc: "Real-time active status check" },
              { id: "charge", label: "Competitive Rate / Rate Card", desc: "Fair market pricing alignment" },
              { id: "reliability", label: "Low Cancellation & Dispute Rate", desc: "Penalize no-shows and disputes" },
              { id: "responsiveness", label: "Average Invite Acceptance Speed", desc: "Fast response dispatch boost" },
            ].map((slider) => (
              <div key={slider.id} className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-white block">{slider.label}</span>
                    <span className="text-[10px] text-slate-400">{slider.desc}</span>
                  </div>
                  <span className="font-mono text-brand-400 font-bold text-xs bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    {weights[slider.id] || 0} pts
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weights[slider.id] || 0}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      matching_weights: {
                        ...weights,
                        [slider.id]: parseInt(e.target.value, 10) || 0,
                      },
                    })
                  }
                  className="w-full accent-brand-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            ))}

            {/* Live Formula Preview Card */}
            <div className="p-4 bg-brand-500/10 border border-brand-500/30 rounded-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-brand-300 block uppercase tracking-wider">
                  Live Dispatch Simulation Preview
                </span>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                  With current weight ratios, a 4.9★ technician located 2.4 km away with 98% reliability scores:
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between pt-3 border-t border-brand-500/20">
                <span className="text-xs font-medium text-slate-400">Calculated Dispatch Score:</span>
                <span className="text-xl font-bold font-mono text-brand-300">
                  {sampleWorkerScore} / 100
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Cancellation Windows & Penalties */}
      {activeTab === "cancellations" && (
        <div className="glass-card p-6 border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <ClockAlert className="w-4 h-4 text-brand-400" />
                <span>Cancellation Windows & Penalty Surcharges</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Define graceful cancellation periods, arrival tolerances, and financial penalties.
              </p>
            </div>
            {renderMeta("cancellation_windows")}
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Grace Windows & Timers
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                label="Free Cancellation Window (Min)"
                helper="Time after booking employer can cancel with zero fee."
                required
              >
                <Input
                  type="number"
                  value={formData.cancellation_windows?.free_cancellation_minutes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      cancellation_windows: {
                        ...formData.cancellation_windows,
                        free_cancellation_minutes: parseInt(e.target.value, 10) || 0,
                      },
                    })
                  }
                />
              </FormField>

              <FormField
                label="Worker Arrival Grace (Min)"
                helper="Allowed buffer past scheduled ETA before marked delayed."
                required
              >
                <Input
                  type="number"
                  value={formData.cancellation_windows?.worker_arrival_grace_minutes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      cancellation_windows: {
                        ...formData.cancellation_windows,
                        worker_arrival_grace_minutes: parseInt(e.target.value, 10) || 0,
                      },
                    })
                  }
                />
              </FormField>

              <FormField
                label="Late Cancellation Window (Hours)"
                helper="Threshold before appointment where full late fee applies."
                required
              >
                <Input
                  type="number"
                  value={formData.cancellation_windows?.late_cancellation_window_hours}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      cancellation_windows: {
                        ...formData.cancellation_windows,
                        late_cancellation_window_hours: parseInt(e.target.value, 10) || 0,
                      },
                    })
                  }
                />
              </FormField>
            </div>
          </div>

          <div className="space-y-4 pt-3 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Automated Penalty Deductions & Surcharges
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                label="Worker No-Show Penalty (₹)"
                helper="Debited automatically from worker wallet balance."
                required
              >
                <Input
                  type="number"
                  value={formData.penalty_amounts?.worker_cancellation}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      penalty_amounts: {
                        ...formData.penalty_amounts,
                        worker_cancellation: parseFloat(e.target.value) || 0,
                      },
                    })
                  }
                />
              </FormField>

              <FormField
                label="Employer Late Cancellation (₹)"
                helper="Charged to employer to compensate assigned worker for transit."
                required
              >
                <Input
                  type="number"
                  value={formData.penalty_amounts?.employer_late_cancellation}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      penalty_amounts: {
                        ...formData.penalty_amounts,
                        employer_late_cancellation: parseFloat(e.target.value) || 0,
                      },
                    })
                  }
                />
              </FormField>

              <FormField
                label="Dispute Fault Surcharge (₹)"
                helper="Administrative levy charged to party at fault in dispute settlement."
                required
              >
                <Input
                  type="number"
                  value={formData.penalty_amounts?.dispute_fault_surcharge}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      penalty_amounts: {
                        ...formData.penalty_amounts,
                        dispute_fault_surcharge: parseFloat(e.target.value) || 0,
                      },
                    })
                  }
                />
              </FormField>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Supported Cities */}
      {activeTab === "cities" && (
        <div className="glass-card p-6 border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-400" />
                <span>Geographic Markets & Active Cities</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage operational cities where customer job posting and worker onboarding are enabled.
              </p>
            </div>
            {renderMeta("supported_cities")}
          </div>

          {/* Add City Row */}
          <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center gap-3">
            <input
              type="text"
              placeholder="City Name (e.g. Ahmedabad)"
              value={newCity.name}
              onChange={(e) => setNewCity({ ...newCity, name: e.target.value })}
              className="bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-3 py-2 w-full sm:w-60 focus:outline-none focus:border-brand-500"
            />
            <input
              type="text"
              placeholder="State (e.g. Gujarat)"
              value={newCity.state}
              onChange={(e) => setNewCity({ ...newCity, state: e.target.value })}
              className="bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-3 py-2 w-full sm:w-60 focus:outline-none focus:border-brand-500"
            />
            <button
              type="button"
              onClick={handleAddCity}
              className="px-4 py-2 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add City</span>
            </button>
          </div>

          {/* City Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {(formData.supported_cities || []).map((city) => (
              <div
                key={city.id}
                className={`p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                  city.active
                    ? "bg-slate-900/80 border-slate-700/80"
                    : "bg-slate-950/40 border-slate-900 opacity-60"
                }`}
              >
                <div>
                  <span className="font-bold text-white text-xs block">{city.name}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{city.state}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleCity(city.id)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      city.active
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {city.active ? "LIVE" : "INACTIVE"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveCity(city.id)}
                    className="p-1 hover:text-rose-400 text-slate-500 transition-colors"
                    title="Remove city"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Maintenance Mode & App Version Gating */}
      {activeTab === "ops" && (
        <div className="glass-card p-6 border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-400" />
                <span>Maintenance Mode & Mobile App Version Gating</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Control emergency system maintenance and client build deprecation thresholds.
              </p>
            </div>
            {renderMeta("maintenance_mode")}
          </div>

          {/* Maintenance Mode */}
          <div className="space-y-4 p-4 bg-slate-900/60 rounded-xl border border-slate-800">
            <Switch
              checked={formData.maintenance_mode?.enabled}
              onChange={(val) =>
                setFormData({
                  ...formData,
                  maintenance_mode: { ...formData.maintenance_mode, enabled: val },
                })
              }
              label="Emergency Marketplace Maintenance Mode"
              description="Halt consumer apps and public APIs. Only whitelisted IP addresses can access services."
            />

            {formData.maintenance_mode?.enabled && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center gap-2 text-xs text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Marketplace is currently in emergency maintenance mode!</span>
              </div>
            )}

            <FormField label="Downtime Banner Announcement">
              <Input
                value={formData.maintenance_mode?.message || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maintenance_mode: { ...formData.maintenance_mode, message: e.target.value },
                  })
                }
                placeholder="Scheduled maintenance message..."
              />
            </FormField>

            {/* Allowed IPs */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 block">
                Whitelisted Bypass IP Addresses
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="e.g. 103.21.244.18"
                  value={newIp}
                  onChange={(e) => setNewIp(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-3 py-1.5 w-60 focus:outline-none focus:border-brand-500"
                />
                <button
                  type="button"
                  onClick={handleAddIp}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-lg flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add IP</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {(formData.maintenance_mode?.allowed_ips || []).map((ip) => (
                  <span
                    key={ip}
                    className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs font-mono flex items-center gap-1.5"
                  >
                    <span>{ip}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveIp(ip)}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* App Version Gating */}
          <div className="space-y-4 p-4 bg-slate-900/60 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">
                  Mobile Build Minimum Version Gating
                </span>
                <span className="text-[11px] text-slate-400">
                  Older client builds will prompt or force users to upgrade from App Store / Play Store.
                </span>
              </div>
              <Switch
                checked={formData.app_version_gating?.force_update_enabled}
                onChange={(val) =>
                  setFormData({
                    ...formData,
                    app_version_gating: { ...formData.app_version_gating, force_update_enabled: val },
                  })
                }
                label="Force Hard Update"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <FormField label="Min Android Version" required>
                <Input
                  value={formData.app_version_gating?.min_android_version || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      app_version_gating: {
                        ...formData.app_version_gating,
                        min_android_version: e.target.value,
                      },
                    })
                  }
                  placeholder="2.4.0"
                />
              </FormField>

              <FormField label="Latest Android Version" required>
                <Input
                  value={formData.app_version_gating?.latest_android_version || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      app_version_gating: {
                        ...formData.app_version_gating,
                        latest_android_version: e.target.value,
                      },
                    })
                  }
                  placeholder="2.5.1"
                />
              </FormField>

              <FormField label="Min iOS Version" required>
                <Input
                  value={formData.app_version_gating?.min_ios_version || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      app_version_gating: {
                        ...formData.app_version_gating,
                        min_ios_version: e.target.value,
                      },
                    })
                  }
                  placeholder="2.2.0"
                />
              </FormField>

              <FormField label="Latest iOS Version" required>
                <Input
                  value={formData.app_version_gating?.latest_ios_version || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      app_version_gating: {
                        ...formData.app_version_gating,
                        latest_ios_version: e.target.value,
                      },
                    })
                  }
                  placeholder="2.3.0"
                />
              </FormField>
            </div>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2.5 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs shadow-lg shadow-brand-500/20 flex items-center gap-2 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save Platform Settings & Audit</span>
        </button>
      </div>

      {/* Confirm Dialog requiring audit compliance justification */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        title="Update Economic Platform Configuration"
        description="Changes to take-rate, matching weights, thresholds, or maintenance mode immediately affect live dispatch and settlement operations. Mandatory audit justification required."
        confirmText="Confirm & Write Audit"
        confirmVariant="primary"
      />
    </form>
  );
}

export default PlatformSettingsForm;
