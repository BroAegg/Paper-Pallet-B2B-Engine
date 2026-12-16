import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProposalGeneratorClient } from "@/components/admin/ProposalGeneratorClient";
import {
  getAdminSettingsRuntime,
  listAdminAccountsRuntime,
  listAdminProposalsRuntime,
  listAdminSkusRuntime,
} from "@/lib/db/adminRuntime";

export const dynamic = "force-dynamic";

export default async function AdminProposalsPage() {
  const [settings, skus, accounts, proposals] = await Promise.all([
    getAdminSettingsRuntime(),
    listAdminSkusRuntime(),
    listAdminAccountsRuntime(),
    listAdminProposalsRuntime(),
  ]);

  return (
    <AdminShell>
      <ProposalGeneratorClient
        settings={settings}
        skus={skus}
        accounts={accounts}
        initialProposals={proposals}
      />
    </AdminShell>
  );
}
