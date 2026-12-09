import Link from "next/link";
import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";
import { formatQuestDate, questClient, questXp } from "@/lib/quests";

type CompletedQuest = {
  quest_date: string;
  daily_quests: { title: string };
};

export default async function StatsPage() {
  const db = await questClient();
  const { data, count, error } = await db.from("quest_completions")
    .select("quest_date, daily_quests!inner(title)", { count: "exact" })
    .order("quest_date", { ascending: false })
    .limit(5)
    .overrideTypes<CompletedQuest[], { merge: false }>();

  return (
    <PageLayout>
      <PageTitle eyebrow="Your progress" title="Stats" />
      <section className="panel page-enter">
        {error ? <p role="alert">Couldn’t load your stats. Try again later.</p> : (
          <>
            <div className="quest-stats-grid">
              <article className="stat-card">
                <p className="stat-value">{count ?? 0}</p>
                <p className="panel-description">Quests completed</p>
              </article>
              <article className="stat-card">
                <p className="stat-value">{(count ?? 0) * questXp}</p>
                <p className="panel-description">Total XP</p>
              </article>
            </div>
            <div className="quest-history card-enter">
              <h2>Recent completions</h2>
              {data?.length ? (
                <ul className="quest-history-list">
                  {data.map(({ quest_date, daily_quests }) => (
                    <li key={quest_date}>
                      <Link className="quest-history-link" href={`/quest/${quest_date}`}>
                        <span>
                          <strong>{daily_quests.title}</strong>
                          <time dateTime={quest_date}>{formatQuestDate(quest_date)}</time>
                        </span>
                        <span className="quest-xp">+{questXp} XP</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="panel-description">
                  Your completed quests will appear here. <Link className="quest-stats-link" href="/quests">See today’s quest</Link>
                </p>
              )}
            </div>
          </>
        )}
      </section>
    </PageLayout>
  );
}
