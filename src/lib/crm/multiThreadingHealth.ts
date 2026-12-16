/**
 * Pure Anti-Turnover Multi-Threading CRM Health Engine
 * Tracks 5 Buying Committee roles per factory account to eliminate single-contact turnover risk.
 */

export const BUYING_COMMITTEE_ROLES = [
  "EXPORT_LOGISTICS",
  "PURCHASING",
  "QA_QC_ENGINEER",
  "WAREHOUSE_HEAD",
  "ESG_DIRECTOR",
] as const;

export type BuyingCommitteeRole = (typeof BUYING_COMMITTEE_ROLES)[number];

export type EngagementStatus = "UNIDENTIFIED" | "IDENTIFIED" | "ENGAGED" | "CHAMPION";

export interface CommitteeSeatInput {
  seatRole: BuyingCommitteeRole;
  engagementStatus: EngagementStatus;
  isPrimaryContact: boolean;
  lastTouchAt: string | null; // ISO UTC timestamp
}

export type MultiThreadingStatus = "HEALTHY" | "HIGH_RISK";

export interface MultiThreadingHealthResult {
  status: MultiThreadingStatus;
  badgeLabel: "MULTI-THREADED" | "HIGH TURNOVER RISK (SINGLE-THREAD)";
  engagedRoleCount: number;
  totalSeats: number;
  scorePercent: number; // 0..100 based on engaged roles out of 5
  daysSincePrimaryTouch: number | null;
  isUnderThreaded: boolean; // engagedRoleCount < 3
  isPrimaryStale: boolean; // daysSincePrimaryTouch > 14 or null
  engagedRoles: BuyingCommitteeRole[];
  missingRoles: BuyingCommitteeRole[];
  reasonsId: string[];
  reasonsEn: string[];
}

export const MIN_ENGAGED_ROLES_FOR_HEALTHY = 3;
export const MAX_PRIMARY_INACTIVE_DAYS = 14;

export function evaluateMultiThreadingHealth(
  contacts: CommitteeSeatInput[],
  referenceDate: Date = new Date()
): MultiThreadingHealthResult {
  const engagedSet = new Set<BuyingCommitteeRole>();

  for (const contact of contacts) {
    if (contact.engagementStatus === "ENGAGED" || contact.engagementStatus === "CHAMPION") {
      engagedSet.add(contact.seatRole);
    }
  }

  const engagedRoles = BUYING_COMMITTEE_ROLES.filter((role) => engagedSet.has(role));
  const missingRoles = BUYING_COMMITTEE_ROLES.filter((role) => !engagedSet.has(role));
  const engagedRoleCount = engagedRoles.length;
  const totalSeats = BUYING_COMMITTEE_ROLES.length;
  const scorePercent = Math.round((engagedRoleCount / totalSeats) * 100);

  // Determine primary contact's last touchpoint (fallback to latest touchpoint among contacts)
  const primaryContact = contacts.find((c) => c.isPrimaryContact);
  let lastTouchIso: string | null = primaryContact?.lastTouchAt ?? null;

  if (!lastTouchIso) {
    const validTimestamps = contacts
      .map((c) => c.lastTouchAt)
      .filter((t): t is string => Boolean(t))
      .sort()
      .reverse();
    lastTouchIso = validTimestamps[0] ?? null;
  }

  let daysSincePrimaryTouch: number | null = null;
  if (lastTouchIso) {
    const diffMs = referenceDate.getTime() - new Date(lastTouchIso).getTime();
    daysSincePrimaryTouch = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  }

  const isUnderThreaded = engagedRoleCount < MIN_ENGAGED_ROLES_FOR_HEALTHY;
  const isPrimaryStale =
    daysSincePrimaryTouch === null || daysSincePrimaryTouch > MAX_PRIMARY_INACTIVE_DAYS;

  const reasonsId: string[] = [];
  const reasonsEn: string[] = [];

  if (isUnderThreaded) {
    reasonsId.push(
      `Baru ${engagedRoleCount} dari ${totalSeats} kursi Buying Committee yang aktif (minimal ${MIN_ENGAGED_ROLES_FOR_HEALTHY} kursi berbeda wajib aktif).`
    );
    reasonsEn.push(
      `Only ${engagedRoleCount} of ${totalSeats} Buying Committee seats engaged (minimum ${MIN_ENGAGED_ROLES_FOR_HEALTHY} distinct roles required).`
    );
  }

  if (daysSincePrimaryTouch === null) {
    reasonsId.push("Belum ada log interaksi (touchpoint) dengan kontak utama.");
    reasonsEn.push("No recorded touchpoint with the primary contact yet.");
  } else if (daysSincePrimaryTouch > MAX_PRIMARY_INACTIVE_DAYS) {
    reasonsId.push(
      `Kontak utama tidak ada interaksi selama ${daysSincePrimaryTouch} hari (batas maksimal ${MAX_PRIMARY_INACTIVE_DAYS} hari).`
    );
    reasonsEn.push(
      `Primary contact has had no touchpoint for ${daysSincePrimaryTouch} days (limit: ${MAX_PRIMARY_INACTIVE_DAYS} days).`
    );
  }

  const status: MultiThreadingStatus =
    isUnderThreaded || isPrimaryStale ? "HIGH_RISK" : "HEALTHY";

  return {
    status,
    badgeLabel:
      status === "HIGH_RISK" ? "HIGH TURNOVER RISK (SINGLE-THREAD)" : "MULTI-THREADED",
    engagedRoleCount,
    totalSeats,
    scorePercent,
    daysSincePrimaryTouch,
    isUnderThreaded,
    isPrimaryStale,
    engagedRoles,
    missingRoles,
    reasonsId,
    reasonsEn,
  };
}
