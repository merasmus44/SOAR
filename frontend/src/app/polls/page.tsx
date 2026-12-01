import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";

export default function PollsPage() {
  return (
    <PageLayout>
      <PageTitle eyebrow="Community" title="Polls" description="Quick questions for the Soar community." />
      <section className="panel">
        <span className="badge badge-sand">Coming soon</span>
        <h2 className="polls-title">Polls will appear here.</h2>
        <p className="panel-description">This page is ready for the polls feature.</p>
      </section>
    </PageLayout>
  );
}
