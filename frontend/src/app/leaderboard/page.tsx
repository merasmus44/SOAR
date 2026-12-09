import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";
import { questClient, questXp } from "@/lib/quests";

type LeaderboardEntry = {
  place: number;
  display_name: string;
  quests_completed: number;
  is_you: boolean;
};

export default async function LeaderboardPage() {
  const db = await questClient();
  const { data, error } = await db.rpc("quest_leaderboard");
  const entries = Array.isArray(data) ? data as LeaderboardEntry[] : [];

  return (
    <PageLayout>
      <PageTitle eyebrow="Community" title="Leaderboard" description="Top 100 members by all-time quest XP." />
      <section className="panel page-enter">
        {error ? (
          <p className="leaderboard-empty" role="alert">Couldn’t load the leaderboard. Try again later.</p>
        ) : entries.length ? (
          <table className="leaderboard-table" aria-label="Quest XP rankings">
            <thead>
              <tr><th scope="col">Rank</th><th scope="col">Member</th><th scope="col">XP</th></tr>
            </thead>
            <tbody>
              {entries.map((entry, index) => (
                <tr key={index}>
                  <td>{entry.place}</td>
                  <td>{entry.display_name}{entry.is_you && <span className="badge">You</span>}</td>
                  <td className="quest-xp">{entry.quests_completed * questXp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="leaderboard-empty">Complete a quest to earn XP and appear here.</p>
        )}
      </section>
    </PageLayout>
  );
}
