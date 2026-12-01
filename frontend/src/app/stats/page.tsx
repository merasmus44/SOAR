import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";

export default function StatsPage() {
  return (
    <PageLayout>
      <PageTitle eyebrow="Your progress" title="Stats" description="Your activity and progress will appear here." />
      <section className="panel">
        <div className="stats-grid">
          {["Quests completed", "Days active", "Current streak"].map((label) => <article className="stat-card" key={label}><p className="stat-value">—</p><p className="panel-description">{label}</p></article>)}
        </div>
        <p className="stats-note">Progress tracking is not connected yet.</p>
      </section>
    </PageLayout>
  );
}
