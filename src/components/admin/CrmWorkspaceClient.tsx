"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  KeyRound,
  Plus,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  X,
  Zap,
} from "lucide-react";
import type { EnrichedCrmAccount } from "@/lib/db/crmRuntime";
import type {
  BuyingCommitteeContactRow,
  ProposalRow,
  RoiLeadRow,
  TrialRow,
} from "@/lib/db/schema";
import {
  BUYING_COMMITTEE_ROLES,
  type BuyingCommitteeRole,
  type EngagementStatus,
} from "@/lib/crm/multiThreadingHealth";
import { formatIdr } from "@/lib/format/currency";

const ROLE_LABELS: Record<BuyingCommitteeRole, string> = {
  EXPORT_LOGISTICS: "Export / Logistics",
  PURCHASING: "Purchasing",
  QA_QC_ENGINEER: "QA / QC Engineer",
  WAREHOUSE_HEAD: "Warehouse Head",
  ESG_DIRECTOR: "ESG / Director",
};

const ZONE_LABELS: Record<string, string> = {
  ZONE_1_BANDUNG_RAYA: "Zone 1 — Bandung Raya",
  ZONE_2_PURWAKARTA_SUBANG: "Zone 2 — Purwakarta & Subang",
  ZONE_3_KARAWANG_CIKARANG: "Zone 3 — Karawang & Cikarang",
};

const TIER_LABELS: Record<string, string> = {
  TIER_1_AIR_FREIGHT: "Tier 1 — Air Freight",
  TIER_2_SEA_EXPORT: "Tier 2 — Sea Export",
  TIER_3_B2B2B_PARTNER: "Tier 3 — B2B2B Partner",
};

const TRIAL_STAGES = [
  "REQUESTED",
  "DELIVERED",
  "TESTED",
  "SIGNED_OFF",
  "BOM_LOCKED",
  "REPEAT_PO",
] as const;

export function CrmWorkspaceClient({
  initialAccounts,
  initialRoiLeads,
  initialUnlinkedTrials,
  initialProposals,
}: {
  initialAccounts: EnrichedCrmAccount[];
  initialRoiLeads: RoiLeadRow[];
  initialUnlinkedTrials: TrialRow[];
  initialProposals: ProposalRow[];
}) {
  const [accounts, setAccounts] = useState<EnrichedCrmAccount[]>(initialAccounts);
  const [roiLeads, setRoiLeads] = useState<RoiLeadRow[]>(initialRoiLeads);
  const [unlinkedTrials, setUnlinkedTrials] = useState<TrialRow[]>(initialUnlinkedTrials);
  const [proposals] = useState<ProposalRow[]>(initialProposals);

  const [activeTab, setActiveTab] = useState<"PIPELINE" | "INBOX">("PIPELINE");
  const [expandedId, setExpandedId] = useState<string | null>(initialAccounts[0]?.account.id ?? null);

  // Filters
  const [fastTrackOnly, setFastTrackOnly] = useState(false);
  const [zoneFilter, setZoneFilter] = useState("ALL");
  const [tierFilter, setTierFilter] = useState("ALL");
  const [healthFilter, setHealthFilter] = useState("ALL");
  const [eprocFilter, setEprocFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Add Account Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newCompany, setNewCompany] = useState("");
  const [newIndustry, setNewIndustry] = useState("Textile & Garment Export");
  const [newZone, setNewZone] = useState("ZONE_1_BANDUNG_RAYA");
  const [newEstate, setNewEstate] = useState("Cimahi / Bandung Raya");
  const [newTier, setNewTier] = useState("TIER_1_AIR_FREIGHT");
  const [newFastTrack, setNewFastTrack] = useState(true);
  const [newVolume, setNewVolume] = useState(120);
  const [newNotes, setNewNotes] = useState("");

  // Busy & Toast
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const refreshCrm = async () => {
    const res = await fetch("/api/admin/crm");
    const json = (await res.json()) as {
      ok: boolean;
      accounts?: EnrichedCrmAccount[];
      roiLeads?: RoiLeadRow[];
      unlinkedTrials?: TrialRow[];
    };
    if (json.ok && json.accounts) {
      setAccounts(json.accounts);
      setRoiLeads(json.roiLeads ?? []);
      setUnlinkedTrials(json.unlinkedTrials ?? []);
    }
  };

  const filteredAccounts = useMemo(() => {
    return accounts.filter((item) => {
      if (fastTrackOnly && !item.account.isFastTrackCashflow) return false;
      if (zoneFilter !== "ALL" && item.account.westJavaZone !== zoneFilter) return false;
      if (tierFilter !== "ALL" && item.account.tier !== tierFilter) return false;
      if (healthFilter !== "ALL" && item.health.status !== healthFilter) return false;
      if (eprocFilter !== "ALL" && item.account.eprocStatus !== eprocFilter) return false;
      if (
        searchQuery.trim() &&
        !`${item.account.companyName} ${item.account.industrialEstate} ${item.account.industry}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [accounts, fastTrackOnly, zoneFilter, tierFilter, healthFilter, eprocFilter, searchQuery]);

  const metrics = useMemo(() => {
    const highRisk = accounts.filter((a) => a.health.status === "HIGH_RISK").length;
    const healthy = accounts.filter((a) => a.health.status === "HEALTHY").length;
    const fastTrack = accounts.filter((a) => a.account.isFastTrackCashflow).length;
    const activeDsrs = accounts.filter((a) => a.dsr?.isActive).length;
    return { highRisk, healthy, fastTrack, activeDsrs };
  }, [accounts]);

  const handlePatchAccount = async (
    accountId: string,
    payload: Record<string, unknown>,
    successText: string
  ) => {
    setBusyKey(accountId);
    try {
      const res = await fetch(`/api/admin/crm/accounts/${accountId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; account?: EnrichedCrmAccount };
      if (res.ok && json.ok && json.account) {
        setAccounts((prev) => prev.map((a) => (a.account.id === accountId ? json.account! : a)));
        showToast(successText);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleGenerateDsr = async (
    accountId: string,
    opts: { pinRequired: boolean; regeneratePin?: boolean; proposalId?: string | null }
  ) => {
    setBusyKey(`dsr-${accountId}`);
    try {
      const res = await fetch("/api/admin/crm/dsr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId,
          pinRequired: opts.pinRequired,
          regeneratePin: opts.regeneratePin ?? false,
          proposalId: opts.proposalId,
          isActive: true,
        }),
      });
      const json = (await res.json()) as { ok: boolean; publicUrlPath?: string };
      if (res.ok && json.ok) {
        await refreshCrm();
        showToast(`Digital Sales Room aktif di ${json.publicUrlPath}`);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyKey("create-account");
    try {
      const res = await fetch("/api/admin/crm/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: newCompany,
          industry: newIndustry,
          westJavaZone: newZone,
          industrialEstate: newEstate,
          tier: newTier,
          isFastTrackCashflow: newFastTrack,
          estimatedMonthlyVolume: Number(newVolume),
          internalNotes: newNotes,
        }),
      });
      const json = (await res.json()) as { ok: boolean; account?: { id: string } };
      if (res.ok && json.ok) {
        await refreshCrm();
        setAddModalOpen(false);
        setNewCompany("");
        setNewNotes("");
        if (json.account?.id) setExpandedId(json.account.id);
        showToast("Akun pabrik baru ditambahkan beserta 5 kursi Buying Committee.");
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handlePromoteLead = async (lead: {
    companyName: string;
    industry?: string;
    contactName: string;
    contactRole: string;
    email: string;
    whatsapp: string;
    westJavaZone?: string;
    monthlyVolume?: number;
  }) => {
    setBusyKey(`promote-${lead.email}`);
    try {
      const res = await fetch("/api/admin/crm/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: lead.companyName,
          industry: lead.industry || "Export / Manufacturing",
          westJavaZone: lead.westJavaZone || "ZONE_1_BANDUNG_RAYA",
          industrialEstate: "Bandung / Jawa Barat",
          tier: "TIER_1_AIR_FREIGHT",
          isFastTrackCashflow: true,
          estimatedMonthlyVolume: lead.monthlyVolume || 100,
          internalNotes: `Dipromosikan dari Lead Publik (${lead.contactRole}).`,
          initialContact: {
            seatRole: "EXPORT_LOGISTICS",
            contactName: lead.contactName,
            jobTitle: lead.contactRole,
            email: lead.email,
            whatsapp: lead.whatsapp,
          },
        }),
      });
      if (res.ok) {
        await refreshCrm();
        setActiveTab("PIPELINE");
        showToast(`${lead.companyName} dipromosikan ke CRM Pipeline!`);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const copyText = (text: string, label: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      showToast(`${label} disalin ke clipboard.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Anti-Turnover Multi-Threading B2B CRM &amp; Digital Sales Room
          </h1>
          <p className="text-sm text-slate-600">
            Cegah kehilangan klien pabrik saat Kepala Gudang pindah: kunci minimal{" "}
            <strong>3 dari 5 kursi Buying Committee</strong> &amp; terbitkan ruang penawaran
            ber-PIN 6 digit.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" /> Tambah Target Pabrik
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 shadow-xs">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* Executive KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-slate-500">Total Akun Pabrik</div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-slate-900">
            {accounts.length}
          </div>
          <div className="text-[11px] text-slate-500">Koridor Jawa Barat Zona 1–3</div>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-red-700">High Turnover Risk</div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-red-700">
            {metrics.highRisk}
          </div>
          <div className="text-[11px] text-red-700">&lt;3 kursi aktif atau diam &gt;14 hari</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-emerald-800">Multi-Threaded Aman</div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-700">
            {metrics.healthy}
          </div>
          <div className="text-[11px] text-emerald-700">≥3 kursi aktif &amp; segar ≤14 hari</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-amber-800">Fast-Track Cashflow</div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-amber-800">
            {metrics.fastTrack}
          </div>
          <div className="text-[11px] text-amber-800">Low MOQ Custom / B2B2B</div>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase text-blue-800">Digital Sales Room</div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-blue-700">
            {metrics.activeDsrs}
          </div>
          <div className="text-[11px] text-blue-700">Ruang klien ber-PIN aktif</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("PIPELINE")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
              activeTab === "PIPELINE"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Pipeline Pabrik ({accounts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("INBOX")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
              activeTab === "INBOX"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Lead &amp; Uji Beban Masuk ({roiLeads.length + unlinkedTrials.length})
          </button>
        </div>

        {activeTab === "PIPELINE" && (
          <button
            type="button"
            onClick={() => setFastTrackOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${
              fastTrackOnly
                ? "border-amber-600 bg-amber-500 text-white shadow-xs"
                : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            Prioritas Fast-Track Cashflow Only
          </button>
        )}
      </div>

      {activeTab === "INBOX" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Lead Kalkulator ROI (`/kalkulator-roi`) — Persetujuan UU PDP Tercatat
            </h2>
            {roiLeads.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                Belum ada lead ROI publik masuk pada sesi ini. Lead dari `/kalkulator-roi` otomatis
                muncul di sini lengkap dengan timestamp UU PDP.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {roiLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="text-xs">
                      <div className="font-bold text-slate-900">
                        {lead.companyName} — {lead.contactName} ({lead.contactRole})
                      </div>
                      <div className="mt-0.5 text-slate-600">
                        {lead.email} • {lead.transportMode} ({lead.routeCode}) • Estimasi Hemat:{" "}
                        <strong className="text-emerald-700">
                          {formatIdr(lead.annualSavingsIdr)}/thn
                        </strong>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        UU PDP Consent ({lead.consentTextVersion}): {lead.consentTimestamp}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePromoteLead(lead)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      <UserPlus className="h-3.5 w-3.5" /> Promosikan ke CRM
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Pengajuan Uji Beban Zero-Risk (`/trial-gratis`) Belum Tertaut ke Akun
            </h2>
            {unlinkedTrials.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                Semua pengajuan uji beban sudah tertaut atau belum ada pengajuan baru.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {unlinkedTrials.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="text-xs">
                      <div className="font-bold text-slate-900">
                        {t.companyName} — {t.contactName} ({t.contactRole})
                      </div>
                      <div className="mt-0.5 text-slate-600">
                        {t.trialType === "FREE_1_UNIT"
                          ? "Gratis 1 Unit Sampel"
                          : "Paket Uji 5 Unit (100% Kredit)"}{" "}
                        • SKU {t.skuCode} • Beban {t.cargoWeightKg} kg
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        UU PDP Consent: {t.consentTimestamp}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePromoteLead(t)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      <UserPlus className="h-3.5 w-3.5" /> Promosikan ke CRM
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="grid gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="search"
              placeholder="Cari nama pabrik / kawasan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
            >
              <option value="ALL">Semua Zona Jawa Barat</option>
              <option value="ZONE_1_BANDUNG_RAYA">Zone 1 — Bandung Raya</option>
              <option value="ZONE_2_PURWAKARTA_SUBANG">Zone 2 — Purwakarta / Subang</option>
              <option value="ZONE_3_KARAWANG_CIKARANG">Zone 3 — Karawang / Cikarang</option>
            </select>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
            >
              <option value="ALL">Semua Tier ICP</option>
              <option value="TIER_1_AIR_FREIGHT">Tier 1 — Air Freight</option>
              <option value="TIER_2_SEA_EXPORT">Tier 2 — Sea Export</option>
              <option value="TIER_3_B2B2B_PARTNER">Tier 3 — B2B2B Partner</option>
            </select>
            <select
              value={healthFilter}
              onChange={(e) => setHealthFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
            >
              <option value="ALL">Semua Skor Multi-Thread</option>
              <option value="HIGH_RISK">HIGH TURNOVER RISK Saja</option>
              <option value="HEALTHY">MULTI-THREADED Aman</option>
            </select>
            <select
              value={eprocFilter}
              onChange={(e) => setEprocFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
            >
              <option value="ALL">Semua Status e-Procurement</option>
              <option value="NOT_REGISTERED_YET">Not Registered Yet</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="REGISTERED">Registered</option>
              <option value="APPROVED_VENDOR">Approved Vendor</option>
            </select>
          </div>

          {/* Account Cards */}
          <div className="space-y-3">
            {filteredAccounts.map((item) => {
              const { account, contacts, health, trial, dsr } = item;
              const isExpanded = expandedId === account.id;
              const isHighRisk = health.status === "HIGH_RISK";

              return (
                <div
                  key={account.id}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-2xs transition-all ${
                    isHighRisk ? "border-red-300" : "border-slate-200"
                  }`}
                >
                  {/* Summary Header Row */}
                  <div className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {account.companyName}
                        </h3>
                        {isHighRisk ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                            <ShieldAlert className="h-3 w-3" /> {health.badgeLabel}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                            <ShieldCheck className="h-3 w-3" /> {health.badgeLabel}
                          </span>
                        )}
                        {account.isFastTrackCashflow && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                            <Zap className="h-3 w-3" /> FAST-TRACK CASHFLOW
                          </span>
                        )}
                        {dsr?.isActive && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                            <KeyRound className="h-3 w-3" /> DSR Aktif
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span>{ZONE_LABELS[account.westJavaZone] ?? account.westJavaZone}</span>
                        <span>•</span>
                        <span>{account.industrialEstate}</span>
                        <span>•</span>
                        <span>{TIER_LABELS[account.tier] ?? account.tier}</span>
                        <span>•</span>
                        <span className="tabular-nums font-semibold text-slate-800">
                          ~{account.estimatedMonthlyVolume} pallet/bln
                        </span>
                        {account.eprocPortal !== "NONE" && (
                          <>
                            <span>•</span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                              Portal {account.eprocPortal}: {account.eprocStatus}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Visual 5-Seat Buying Committee Progress Bar */}
                      <div className="mt-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-500">
                            Buying Committee ({health.engagedRoleCount}/5 aktif):
                          </span>
                          {BUYING_COMMITTEE_ROLES.map((role) => {
                            const seat = contacts.find((c) => c.seatRole === role);
                            const engaged =
                              seat?.engagementStatus === "ENGAGED" ||
                              seat?.engagementStatus === "CHAMPION";
                            const identified = seat?.engagementStatus === "IDENTIFIED";
                            return (
                              <span
                                key={role}
                                className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                  engaged
                                    ? "bg-emerald-600 text-white"
                                    : identified
                                      ? "bg-amber-100 text-amber-900"
                                      : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                {ROLE_LABELS[role]}
                              </span>
                            );
                          })}
                        </div>
                        {isHighRisk && health.reasonsId.length > 0 && (
                          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-red-700">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>{health.reasonsId.join(" ")}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {dsr?.isActive && (
                        <Link
                          href={`/room/${dsr.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100"
                        >
                          Buka DSR <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : account.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
                      >
                        {isExpanded ? (
                          <>
                            Tutup Detail <ChevronUp className="h-4 w-4" />
                          </>
                        ) : (
                          <>
                            Kelola 5 Kursi &amp; DSR <ChevronDown className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Multi-Threading & DSR Detail Panel */}
                  {isExpanded && (
                    <div className="border-t border-slate-200 bg-slate-50 p-5">
                      <div className="grid gap-5 lg:grid-cols-12">
                        {/* 5-Seat Buying Committee Matrix */}
                        <div className="space-y-3 lg:col-span-7">
                          <div className="flex items-center justify-between">
                            <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                              <Users className="h-4 w-4 text-blue-700" />
                              Matriks 5 Kursi Buying Committee (Anti-Turnover)
                            </h4>
                            <span className="text-[11px] text-slate-500">
                              Kontak utama terakhir disentuh:{" "}
                              <strong>
                                {health.daysSincePrimaryTouch !== null
                                  ? `${health.daysSincePrimaryTouch} hari lalu`
                                  : "Belum ada"}
                              </strong>
                            </span>
                          </div>

                          <div className="space-y-2">
                            {BUYING_COMMITTEE_ROLES.map((role) => {
                              const seat: BuyingCommitteeContactRow =
                                contacts.find((c) => c.seatRole === role) ?? {
                                  id: `${account.id}-seat-${role.toLowerCase()}`,
                                  accountId: account.id,
                                  seatRole: role,
                                  contactName: "",
                                  jobTitle: "",
                                  email: "",
                                  whatsapp: "",
                                  isPrimaryContact: false,
                                  engagementStatus: "UNIDENTIFIED",
                                  lastTouchAt: null,
                                  notes: "",
                                  createdAt: "",
                                  updatedAt: "",
                                };

                              return (
                                <SeatRowEditor
                                  key={seat.id}
                                  seat={seat}
                                  roleLabel={ROLE_LABELS[role]}
                                  busy={busyKey === account.id}
                                  onSave={(updatedSeat, touchNow) =>
                                    handlePatchAccount(
                                      account.id,
                                      {
                                        contactUpdate: {
                                          id: updatedSeat.id,
                                          seatRole: role,
                                          contactName: updatedSeat.contactName,
                                          jobTitle: updatedSeat.jobTitle,
                                          email: updatedSeat.email,
                                          whatsapp: updatedSeat.whatsapp,
                                          isPrimaryContact: updatedSeat.isPrimaryContact,
                                          engagementStatus:
                                            updatedSeat.engagementStatus as EngagementStatus,
                                          touchNow,
                                        },
                                      },
                                      touchNow
                                        ? `Touchpoint ${ROLE_LABELS[role]} dicatat hari ini!`
                                        : `Kursi ${ROLE_LABELS[role]} diperbarui.`
                                    )
                                  }
                                />
                              );
                            })}
                          </div>
                        </div>

                        {/* Right Column: DSR Generator + Trial Lifecycle + Account Controls */}
                        <div className="space-y-4 lg:col-span-5">
                          {/* Digital Sales Room 1-Click Control */}
                          <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-800">
                                <Share2 className="h-4 w-4" /> Digital Sales Room (`/room/[slug]`)
                              </h4>
                              {dsr?.isActive && (
                                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                  LIVE
                                </span>
                              )}
                            </div>

                            {dsr ? (
                              <div className="mt-3 space-y-2.5 text-xs">
                                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                                  <span className="truncate font-mono font-bold text-blue-800">
                                    /room/{dsr.slug}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      copyText(
                                        `${window.location.origin}/room/${dsr.slug}`,
                                        "URL Digital Sales Room"
                                      )
                                    }
                                    className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-blue-700"
                                  >
                                    <Copy className="h-3.5 w-3.5" /> Copy
                                  </button>
                                </div>

                                <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
                                  <div>
                                    <div className="text-[10px] font-bold text-amber-800">
                                      PIN Akses 6-Digit ({dsr.pinRequired ? "AKTIF" : "NONAKTIF"})
                                    </div>
                                    <div className="tabular-nums font-mono text-base font-extrabold tracking-widest text-slate-900">
                                      {dsr.pinCodeAdmin || "—"}
                                    </div>
                                  </div>
                                  <div className="flex gap-1.5">
                                    {dsr.pinCodeAdmin && (
                                      <button
                                        type="button"
                                        onClick={() => copyText(dsr.pinCodeAdmin!, "PIN 6-Digit")}
                                        className="rounded border border-amber-300 bg-white px-2 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                                      >
                                        Copy PIN
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleGenerateDsr(account.id, {
                                          pinRequired: dsr.pinRequired,
                                          regeneratePin: true,
                                          proposalId: dsr.proposalId,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                                    >
                                      <RefreshCw className="h-3 w-3" /> Rotasi
                                    </button>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                                    <input
                                      type="checkbox"
                                      checked={dsr.pinRequired}
                                      onChange={(e) =>
                                        handleGenerateDsr(account.id, {
                                          pinRequired: e.target.checked,
                                          proposalId: dsr.proposalId,
                                        })
                                      }
                                      className="h-3.5 w-3.5 accent-blue-700"
                                    />
                                    Wajibkan PIN 6-Digit (Anti Bocor Harga)
                                  </label>

                                  <Link
                                    href={`/room/${dsr.slug}`}
                                    target="_blank"
                                    className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline"
                                  >
                                    Buka Ruang Klien <ExternalLink className="h-3 w-3" />
                                  </Link>
                                </div>

                                {proposals.length > 0 && (
                                  <label className="block pt-1">
                                    <span className="text-[10px] font-bold uppercase text-slate-500">
                                      Tautkan Proposal Tersimpan:
                                    </span>
                                    <select
                                      value={dsr.proposalId ?? ""}
                                      onChange={(e) =>
                                        handleGenerateDsr(account.id, {
                                          pinRequired: dsr.pinRequired,
                                          proposalId: e.target.value || null,
                                        })
                                      }
                                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                    >
                                      <option value="">-- Auto Proposal Default Akun --</option>
                                      {proposals.map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.proposalNumber} — {p.prospectCompany} (
                                          {formatIdr(p.grandTotalIdr)})
                                        </option>
                                      ))}
                                    </select>
                                  </label>
                                )}
                              </div>
                            ) : (
                              <div className="mt-3">
                                <p className="text-xs text-slate-600">
                                  Terbitkan portal privat `/room/{account.slug}` dengan PIN 6-digit
                                  otomatis (ROI, Proposal 10-Hal, Lab Proof &amp; Uji Beban).
                                </p>
                                <button
                                  type="button"
                                  disabled={busyKey === `dsr-${account.id}`}
                                  onClick={() =>
                                    handleGenerateDsr(account.id, { pinRequired: true })
                                  }
                                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
                                >
                                  <Sparkles className="h-3.5 w-3.5" />
                                  Generate Digital Sales Room (PIN 6-Digit)
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Trial Lifecycle & e-Procurement & Fast-Track */}
                          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                              Lifecycle Uji Beban, e-Procurement &amp; Prioritas
                            </h4>

                            {trial ? (
                              <div>
                                <div className="text-[11px] font-semibold text-slate-600">
                                  Tahap Uji Beban ({trial.trialType === "FREE_1_UNIT" ? "1-Unit Free" : "5-Unit Credited"} • {trial.skuCode}):
                                </div>
                                <select
                                  value={trial.stage}
                                  onChange={(e) =>
                                    handlePatchAccount(
                                      account.id,
                                      { trialUpdate: { trialId: trial.id, stage: e.target.value } },
                                      `Tahap uji beban diperbarui ke ${e.target.value}.`
                                    )
                                  }
                                  className="mt-1 w-full rounded-lg border border-emerald-300 bg-emerald-50/50 px-2.5 py-1.5 text-xs font-bold text-emerald-950"
                                >
                                  {TRIAL_STAGES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            ) : (
                              <div className="text-xs text-slate-500">
                                Belum ada catatan Uji Beban aktif untuk pabrik ini.
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                              <label className="block">
                                <span className="text-[10px] font-bold text-slate-500">
                                  Portal e-Procurement
                                </span>
                                <select
                                  value={account.eprocPortal}
                                  onChange={(e) =>
                                    handlePatchAccount(
                                      account.id,
                                      { accountPatch: { eprocPortal: e.target.value } },
                                      "Portal e-Procurement diperbarui."
                                    )
                                  }
                                  className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                                >
                                  <option value="NONE">None</option>
                                  <option value="PADI_UMKM">PaDi UMKM / Padisera</option>
                                  <option value="BIO_FARMA">Bio Farma</option>
                                  <option value="KALBE">Kalbe</option>
                                  <option value="ASTRA">Astra</option>
                                  <option value="COUPA_ARIBA">Coupa / SAP Ariba</option>
                                </select>
                              </label>
                              <label className="block">
                                <span className="text-[10px] font-bold text-slate-500">
                                  Status Registrasi
                                </span>
                                <select
                                  value={account.eprocStatus}
                                  onChange={(e) =>
                                    handlePatchAccount(
                                      account.id,
                                      { accountPatch: { eprocStatus: e.target.value } },
                                      "Status e-Procurement diperbarui."
                                    )
                                  }
                                  className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                                >
                                  <option value="NOT_REGISTERED_YET">Not Registered Yet</option>
                                  <option value="IN_PROGRESS">In Progress</option>
                                  <option value="REGISTERED">Registered</option>
                                  <option value="APPROVED_VENDOR">Approved Vendor</option>
                                </select>
                              </label>
                            </div>

                            <label className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                              <input
                                type="checkbox"
                                checked={account.isFastTrackCashflow}
                                onChange={(e) =>
                                  handlePatchAccount(
                                    account.id,
                                    { accountPatch: { isFastTrackCashflow: e.target.checked } },
                                    "Tag Fast-Track Cashflow diperbarui."
                                  )
                                }
                                className="h-4 w-4 accent-amber-600"
                              />
                              Tandai Fast-Track Cashflow (Low MOQ Custom / B2B2B)
                            </label>

                            <div className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
                              <strong className="text-slate-800">Catatan Internal CEO (Privat):</strong>{" "}
                              {account.internalNotes || "—"}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ADD NEW TARGET FACTORY MODAL */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">Tambah Target Pabrik Baru</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAccount} className="mt-4 space-y-3 text-xs">
              <label className="block">
                <span className="font-bold text-slate-700">Nama Perusahaan / Pabrik *</span>
                <input
                  required
                  type="text"
                  placeholder="PT ..."
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-bold text-slate-700">Zona Jawa Barat</span>
                  <select
                    value={newZone}
                    onChange={(e) => setNewZone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="ZONE_1_BANDUNG_RAYA">Zone 1 — Bandung Raya</option>
                    <option value="ZONE_2_PURWAKARTA_SUBANG">Zone 2 — Purwakarta / Subang</option>
                    <option value="ZONE_3_KARAWANG_CIKARANG">Zone 3 — Karawang / Cikarang</option>
                  </select>
                </label>
                <label className="block">
                  <span className="font-bold text-slate-700">Tier ICP</span>
                  <select
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="TIER_1_AIR_FREIGHT">Tier 1 — Air Freight</option>
                    <option value="TIER_2_SEA_EXPORT">Tier 2 — Sea Export</option>
                    <option value="TIER_3_B2B2B_PARTNER">Tier 3 — B2B2B Partner</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-bold text-slate-700">Kawasan / Lokasi</span>
                  <input
                    type="text"
                    value={newEstate}
                    onChange={(e) => setNewEstate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="font-bold text-slate-700">Est. Volume / Bulan</span>
                  <input
                    type="number"
                    min={15}
                    value={newVolume}
                    onChange={(e) => setNewVolume(Number(e.target.value))}
                    className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </label>
              </div>
              <label className="block">
                <span className="font-bold text-slate-700">Sektor Industri</span>
                <input
                  type="text"
                  value={newIndustry}
                  onChange={(e) => setNewIndustry(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </label>
              <label className="flex items-center gap-2 font-semibold text-amber-900">
                <input
                  type="checkbox"
                  checked={newFastTrack}
                  onChange={(e) => setNewFastTrack(e.target.checked)}
                  className="h-4 w-4 accent-amber-600"
                />
                Fast-Track Cashflow (Low MOQ Custom / B2B2B / Tanpa Audit Awal)
              </label>
              <label className="block">
                <span className="font-bold text-slate-700">Catatan Internal (Privat)</span>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busyKey === "create-account"}
                  className="rounded-lg bg-blue-700 px-4 py-2 font-bold text-white hover:bg-blue-800"
                >
                  Simpan Akun Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SeatRowEditor({
  seat,
  roleLabel,
  busy,
  onSave,
}: {
  seat: BuyingCommitteeContactRow;
  roleLabel: string;
  busy: boolean;
  onSave: (updated: BuyingCommitteeContactRow, touchNow: boolean) => void;
}) {
  const [name, setName] = useState(seat.contactName);
  const [title, setTitle] = useState(seat.jobTitle);
  const [status, setStatus] = useState(seat.engagementStatus);

  return (
    <div className="grid items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-xs sm:grid-cols-12">
      <div className="sm:col-span-3">
        <div className="font-bold text-slate-900">{roleLabel}</div>
        {seat.isPrimaryContact && (
          <span className="inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold text-blue-700">
            PRIMARY
          </span>
        )}
      </div>
      <input
        type="text"
        placeholder="Nama PIC..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="rounded border border-slate-300 px-2 py-1 text-xs sm:col-span-3"
      />
      <select
        value={status}
        onChange={(e) => {
          const nextStatus = e.target.value;
          setStatus(nextStatus);
          onSave({ ...seat, contactName: name, jobTitle: title, engagementStatus: nextStatus }, false);
        }}
        className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold sm:col-span-3"
      >
        <option value="UNIDENTIFIED">UNIDENTIFIED</option>
        <option value="IDENTIFIED">IDENTIFIED</option>
        <option value="ENGAGED">ENGAGED</option>
        <option value="CHAMPION">CHAMPION</option>
      </select>
      <div className="flex justify-end gap-1 sm:col-span-3">
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            onSave({ ...seat, contactName: name, jobTitle: title, engagementStatus: status }, true)
          }
          title="Catat interaksi / touchpoint hari ini"
          className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2 py-1 text-[10px] font-bold text-white hover:bg-blue-700"
        >
          <Clock className="h-3 w-3" /> Touch Today
        </button>
      </div>
    </div>
  );
}
