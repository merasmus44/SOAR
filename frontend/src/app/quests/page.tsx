import Link from "next/link";
import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";

export default function QuestsPage() {
  return (
    <PageLayout>
      <PageTitle eyebrow="Explore" title="Quests" description="Browse daily ideas and choose one that fits your day." />
      <section className="panel">
        <p className="small-label">Start here</p>
        <h2 className="quests-title">Your quests will show up here.</h2>
        <p className="panel-description">Open the sample quest page to see how an individual quest route works.</p>
        <Link className="quest-link" href="/quest/first-quest">Open sample quest</Link>
      </section>
    </PageLayout>
  );
}
