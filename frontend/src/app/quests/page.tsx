import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageLayout } from "@/components/page-layout";
import { PageTitle } from "@/components/page-title";
import { QuestMeta } from "@/components/quest-meta";
import { QuestPending } from "@/components/quest-pending";
import { QuestSubmit } from "@/components/quest-submit";
import { createDailyQuest, getDailyQuest } from "@/lib/daily-quest";
import { formatQuestDate, questClient, questXp, todayInSoar } from "@/lib/quests";

export default async function QuestsPage({ searchParams }: {
  searchParams: Promise<{ generation?: string }>;
}) {
  const { generation } = await searchParams;
  return (
    <PageLayout>
      <PageTitle title="Quests" description="A new optional challenge every day." />
      <section className="panel daily-quest page-enter">
        <Suspense fallback={<p role="status">Loading today’s quest…</p>}>
          <TodayQuest generation={generation} />
        </Suspense>
      </section>
    </PageLayout>
  );
}

async function TodayQuest({ generation }: { generation?: string }) {
  const db = await questClient();
  const date = todayInSoar();
  const daily = await getDailyQuest(db, date);

  if (daily.status === "unavailable") {
    return <p role="alert">Couldn’t load today’s quest. Refresh the page to try again.</p>;
  }

  if (daily.status !== "ready") {
    const generateForm = <form action={requestDailyQuest.bind(null, date)}><QuestSubmit /></form>;
    return (
      <div className="card-enter">
        <time className="quest-label" dateTime={date}>{formatQuestDate(date)}</time>
        <h2 className="quests-title">Today’s quest</h2>
        <p className="panel-description">
          Generate one challenge for everyone on SOAR today. Complete it to earn {questXp} XP.
        </p>
        {generation === "error" && <p className="quest-error" role="alert">Couldn’t generate a quest. Try again.</p>}
        {generation === "pending" ? <QuestPending retry={generateForm} /> : generateForm}
      </div>
    );
  }

  const { quest } = daily;
  const completion = await db.from("quest_completions")
    .select("quest_date").eq("quest_date", date).maybeSingle();
  return (
    <div className="card-enter">
      <div className="quest-heading">
        <time className="quest-label" dateTime={date}>{formatQuestDate(date)}</time>
        {completion.data ? (
          <span className="quest-status"><span aria-hidden="true">✓</span> Completed</span>
        ) : (
          <span className="quest-status">Today’s quest is ready</span>
        )}
      </div>
      <h2 className="quests-title">{quest.title}</h2>
      <QuestMeta category={quest.category} minutes={quest.minutes} />
      <Link className="quest-link" href={`/quest/${date}`}>
        {completion.data ? "View completed quest" : "View quest"}
      </Link>
      {completion.data && <BonusQuest db={db} date={date} generation={generation} />}
    </div>
  );
}

async function BonusQuest({ db, date, generation }: {
  db: Awaited<ReturnType<typeof questClient>>;
  date: string;
  generation?: string;
}) {
  const bonus = await getDailyQuest(db, date, true);
  const form = <form action={requestBonusQuest.bind(null, date)}><QuestSubmit bonus /></form>;

  return (
    <section className="quest-history">
      <h2>Bonus quest</h2>
      <p className="panel-description">An extra challenge for today. Daily XP has already been earned.</p>
      {bonus.status === "ready" ? (
        <div className="card-enter">
          <h3 className="quests-title">{bonus.quest.title}</h3>
          <p className="panel-description">{bonus.quest.category} · {bonus.quest.minutes} min</p>
          <ol className="quest-instructions quest-steps">
            {bonus.quest.instructions.split("\n").map((step, index) => <li key={index}>{step}</li>)}
          </ol>
        </div>
      ) : (
        <>
          {generation === "bonus-error" && <p className="quest-error" role="alert">Couldn’t generate a bonus quest. Try again.</p>}
          {generation === "bonus-pending" ? <QuestPending retry={form} label="bonus quest" /> : form}
        </>
      )}
    </section>
  );
}

async function requestBonusQuest(date: string) {
  "use server";

  if (date !== todayInSoar()) redirect("/quests");
  const db = await questClient();
  const { data, error } = await db.from("quest_completions").select("quest_date").eq("quest_date", date).maybeSingle();
  if (error || !data) redirect("/quests");

  const result = await createDailyQuest(db, date, true);
  if (result.status === "pending") redirect("/quests?generation=bonus-pending");
  if (result.status !== "ready") redirect("/quests?generation=bonus-error");
  revalidatePath("/quests");
  redirect("/quests");
}

async function requestDailyQuest(date: string) {
  "use server";

  if (date !== todayInSoar()) redirect("/quests");
  const db = await questClient();
  const result = await createDailyQuest(db, date);
  if (result.status === "pending") redirect("/quests?generation=pending");
  if (result.status !== "ready") redirect("/quests?generation=error");
  revalidatePath("/quests");
  redirect("/quests");
}
