import React, { useState } from "react";
import { User, Briefcase, Image as ImageIcon, ChevronRight, ChevronLeft } from "lucide-react";

/**
 * Side-by-side employer claim vs. worker defense comparison panel.
 */
export default function DisputeClaimsComparison({ dispute }) {
  const [employerImgIdx, setEmployerImgIdx] = useState(0);
  const [workerImgIdx, setWorkerImgIdx] = useState(0);

  if (!dispute) return null;
  const { customer_claim, worker_defense, dispute_amount, employer_name, worker_name } = dispute;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Employer Claim */}
      <ClaimCard
        title="Customer Claim"
        party={employer_name}
        icon={<User className="w-4 h-4 text-rose-400" />}
        iconBg="bg-rose-950/50 border-rose-800"
        headerColor="text-rose-400"
        statement={customer_claim?.statement}
        requestedAmount={customer_claim?.requested_refund}
        evidenceUrls={customer_claim?.evidence_urls || []}
        imgIdx={employerImgIdx}
        setImgIdx={setEmployerImgIdx}
        amountLabel="Refund Requested"
      />

      {/* Worker Defense */}
      <ClaimCard
        title="Worker Defense"
        party={worker_name}
        icon={<Briefcase className="w-4 h-4 text-emerald-400" />}
        iconBg="bg-emerald-950/50 border-emerald-800"
        headerColor="text-emerald-400"
        statement={worker_defense?.statement}
        evidenceUrls={worker_defense?.evidence_urls || []}
        imgIdx={workerImgIdx}
        setImgIdx={setWorkerImgIdx}
        amountLabel={null}
      />
    </div>
  );
}

function ClaimCard({
  title, party, icon, iconBg, headerColor, statement, requestedAmount,
  evidenceUrls, imgIdx, setImgIdx, amountLabel,
}) {
  const hasImages = evidenceUrls && evidenceUrls.length > 0;

  return (
    <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
      {/* Header */}
      <div className={`flex items-center gap-2.5 px-4 py-3 border-b border-slate-800`}>
        <div className={`p-1.5 rounded-lg border ${iconBg}`}>{icon}</div>
        <div>
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">{title}</p>
          <p className={`text-sm font-bold ${headerColor}`}>{party}</p>
        </div>
        {amountLabel && requestedAmount != null && (
          <div className="ml-auto text-right">
            <p className="text-[10px] text-slate-500 uppercase">{amountLabel}</p>
            <p className="text-sm font-bold text-rose-300 font-mono">
              ₹{requestedAmount.toLocaleString("en-IN")}
            </p>
          </div>
        )}
      </div>

      {/* Statement */}
      <div className="px-4 py-3">
        <p className="text-sm text-slate-300 leading-relaxed italic">
          "{statement || "No statement provided."}"
        </p>
      </div>

      {/* Evidence Photos */}
      {hasImages ? (
        <div className="px-4 pb-4">
          <p className="text-[10px] text-slate-500 uppercase font-semibold mb-2 flex items-center gap-1">
            <ImageIcon className="w-3 h-3" /> Evidence ({evidenceUrls.length} photo{evidenceUrls.length > 1 ? "s" : ""})
          </p>
          <div className="relative rounded-lg overflow-hidden aspect-video bg-slate-950">
            <img
              src={evidenceUrls[imgIdx]}
              alt={`Evidence ${imgIdx + 1}`}
              className="w-full h-full object-cover"
            />
            {evidenceUrls.length > 1 && (
              <>
                <button
                  onClick={() => setImgIdx((p) => Math.max(0, p - 1))}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-black/60 hover:bg-black/80 text-white"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setImgIdx((p) => Math.min(evidenceUrls.length - 1, p + 1))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-black/60 hover:bg-black/80 text-white"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full">
                  {imgIdx + 1}/{evidenceUrls.length}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="px-4 pb-4">
          <div className="rounded-lg bg-slate-950/60 border border-slate-800 border-dashed p-4 text-center text-xs text-slate-600">
            No photo evidence submitted
          </div>
        </div>
      )}
    </div>
  );
}
