import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";

export default function LeaderboardPage() {
  return (
    <PageLayout>
      <PageTitle eyebrow="Community" title="Leaderboard" description="Check in on the community and celebrate everyone's progress." />
      <section className="panel">
        <div className="leaderboard-heading"><h2 className="section-heading">This week</h2><span className="badge">Weekly</span></div>
        <p className="leaderboard-empty">The leaderboard will appear here.</p>
      </section>
    </PageLayout>
  );
}
