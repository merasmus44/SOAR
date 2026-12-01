import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";
import { ThemeSwitch } from "@/components/theme-switch";

export default function SettingsPage() {
  return (
    <PageLayout>
      <PageTitle eyebrow="Your account" title="Settings" description="Manage your preferences." />
      <section className="panel">
        <h2 className="appearance-heading">Appearance</h2>
        <ThemeSwitch />
      </section>
    </PageLayout>
  );
}
