import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { CrmWorkspaceClient } from "@/components/admin/CrmWorkspaceClient";
import { getCrmDashboardRuntime } from "@/lib/db/crmRuntime";

export const dynamic = "force-dynamic";

export default async function AdminCrmPage() {
  const data = await getCrmDashboardRuntime();

  return (
    <AdminShell>
      <CrmWorkspaceClient
        initialAccounts={data.accounts}
        initialRoiLeads={data.roiLeads}
        initialUnlinkedTrials={data.unlinkedTrials}
        initialProposals={data.proposals}
      />
    </AdminShell>
  );
}
