import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsConsoleClient } from "@/components/admin/SettingsConsoleClient";
import { getAdminSettingsRuntime, listAdminSkusRuntime } from "@/lib/db/adminRuntime";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, skus] = await Promise.all([
    getAdminSettingsRuntime(),
    listAdminSkusRuntime(),
  ]);

  return (
    <AdminShell>
      <SettingsConsoleClient initialSettings={settings} initialSkus={skus} />
    </AdminShell>
  );
}
