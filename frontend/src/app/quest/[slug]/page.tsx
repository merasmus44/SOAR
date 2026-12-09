import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";
import { QuestMeta } from "@/components/quest-meta";
import { QuestSubmit } from "@/components/quest-submit";
import { formatQuestDate, questClient, questXp, todayInSoar } from "@/lib/quests";

export default async function QuestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;
  const today = todayInSoar();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(slug) || slug > today) notFound();
  const date = new Date(slug + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== slug) notFound();

  const db = await questClient();
  const [quest, completion] = await Promise.all([
    db.from("daily_quests").select("title, instructions, category, minutes").eq("quest_date", slug).maybeSingle(),
    db.from("quest_completions").select("quest_date").eq("quest_date", slug).maybeSingle(),
  ]);
  const isToday = slug === today;
  if (!quest.error && !completion.error) {
    if (isToday && !quest.data) redirect("/quests");
    if (!isToday && (!quest.data || !completion.data)) notFound();
  }

  async function completeQuest() {
    "use server";

    if (slug !== todayInSoar()) redirect("/quests");
    const db = await questClient();
    const { error } = await db.from("quest_completions").insert({ quest_date: slug });
    // A second click can race the first. The database keeps just one row.
    if (error && error.code !== "23505") redirect(`/quest/${slug}?error=save`);
    revalidatePath(`/quest/${slug}`);
    revalidatePath("/quests");
    revalidatePath("/stats");
    revalidatePath("/leaderboard");
    redirect(`/quest/${slug}#quest-completion`);
  }

  const { error } = await searchParams;
  const steps = quest.data?.instructions.split(/\r?\n/).map((step: string) => step.trim()).filter(Boolean) ?? [];
  return (
    <PageLayout>
      <PageTitle eyebrow={isToday ? "Today’s quest" : formatQuestDate(slug)} title={quest.data?.title ?? "Quest"} />
      <section className="panel daily-quest page-enter">
        {quest.error || completion.error || !quest.data ? (
          <p role="alert">This quest is unavailable right now.</p>
        ) : (
          <>
            <QuestMeta category={quest.data.category} minutes={quest.data.minutes} />
            <h2 className="quests-title">What to do</h2>
            {steps.length > 1 ? (
              <ol className="quest-instructions quest-steps">
                {steps.map((step: string, index: number) => <li key={index}>{step}</li>)}
              </ol>
            ) : (
              <p className="panel-description quest-instructions">{quest.data.instructions}</p>
            )}
            {completion.data ? (
              <div className="quest-completed card-enter" id="quest-completion" tabIndex={-1}>
                <span className="quest-check" aria-hidden="true">✓</span>
                <div role="status">
                  <strong>Quest complete</strong>
                  <p>+{questXp} XP earned</p>
                </div>
                <Link className="quest-stats-link" href="/stats">View stats</Link>
              </div>
            ) : (
              <div className="quest-actions">
                {error === "save" && <p className="quest-error" role="alert">Couldn’t save your completion. Try again.</p>}
                <form action={completeQuest}>
                  <QuestSubmit complete />
                </form>
                <Link className="quest-back" href="/dashboard">Skip</Link>
              </div>
            )}
          </>
        )}
        {(completion.data || quest.error || completion.error) && (
          <Link className="quest-back" href={isToday ? "/quests" : "/stats"}>{isToday ? "Back to quests" : "Back to stats"}</Link>
        )}
      </section>
    </PageLayout>
  );
}
