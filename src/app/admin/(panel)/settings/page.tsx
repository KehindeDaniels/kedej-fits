import { requireAdmin } from "@/lib/admin/dal";
import { getSiteSettings } from "@/lib/data/site-settings";
import { PageTitle } from "../ui";
import { SettingsForm } from "./settings-form";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getSiteSettings();

  return (
    <>
      <PageTitle eyebrow="SITE" title="Settings" />
      <SettingsForm settings={settings} />
    </>
  );
}
