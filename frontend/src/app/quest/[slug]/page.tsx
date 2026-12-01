import Link from "next/link";
import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";

export default async function QuestDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageLayout>
      <PageTitle eyebrow="Quest details" title="Quest" description="This page is ready for individual quest information." />
      <section className="panel">
        <p className="quest-label">Quest ID</p>
        <p className="quest-id">{slug}</p>
        <Link className="quest-back" href="/quests">Back to quests</Link>
      </section>
    </PageLayout>
  );
}
